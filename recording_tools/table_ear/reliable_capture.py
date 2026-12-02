"""Lossless archival capture that cannot be blocked by live speech decoding.

The archival writer drains a FIFO independently of the recognizer. Stop is a
sentinel placed AFTER the microphone has stopped; every submitted block before
that sentinel must be written before the WAV closes. Live decoding is optional,
bounded, and never determines which samples reach disk.
"""

from __future__ import annotations

import datetime
import json
import os
from pathlib import Path
import queue
import threading
import time
import wave

import numpy as np

class PCM16WaveFile:
    """Exclusive creation and live-updated WAV headers, with periodic fsync."""
    def __init__(self, path, mode, samplerate, channels, subtype):
        if mode != "x" or channels != 1 or subtype != "PCM_16":
            raise ValueError("Unsupported archive format")
        self._handle = open(path, "xb")
        self._wave = wave.open(self._handle, "wb")
        self._wave.setnchannels(channels)
        self._wave.setsampwidth(2)
        self._wave.setframerate(samplerate)

    def write(self, samples):
        pcm = np.clip(np.rint(samples * 32768.0), -32768, 32767).astype("<i2")
        # writeframes, unlike writeframesraw, patches the header on every block.
        self._wave.writeframes(pcm.tobytes())

    def flush(self):
        self._handle.flush()
        os.fsync(self._handle.fileno())

    def close(self):
        try:
            self._wave.close()
            self.flush()
        finally:
            self._handle.close()


class ReliableCapture:
    def __init__(self, session_dir, decoder=None, on_record=None, on_level=None,
                 threshold=0.006, sample_rate=16000, live_queue_blocks=1500,
                 flush_interval=1.0, file_factory=None):
        self.session_dir = Path(session_dir)
        self.session_dir.mkdir(parents=True, exist_ok=True)
        self.sample_rate = sample_rate
        self.threshold = threshold
        self.decoder = decoder
        self.on_record = on_record
        self.on_level = on_level
        self.flush_interval = flush_interval
        self.started_at = datetime.datetime.now().astimezone()
        self.started_monotonic = time.monotonic()
        self.audio_queue = queue.Queue()
        self.live_queue = queue.Queue(maxsize=live_queue_blocks)
        self._submission_lock = threading.Lock()
        self._stats_lock = threading.RLock()
        self._manifest_lock = threading.Lock()
        self._accepting = True
        self._stop_sent = False
        self._writer_done = threading.Event()
        self._live_done = threading.Event()
        self._abandon_live = threading.Event()
        self._sentinel = object()
        self.submitted_frames = 0
        self.written_frames = 0
        self.live_dropped_frames = 0
        self.live_errors = []
        self.input_warnings = []
        self.recording_error = ""
        self.last_write_monotonic = self.started_monotonic
        self._manifest_path = self.session_dir / "recording_manifest.json"
        self._wav_path = self.session_dir / "raw_audio.wav"
        self._factory = file_factory or PCM16WaveFile
        self._file = self._factory(str(self._wav_path), mode="x", samplerate=sample_rate,
                                   channels=1, subtype="PCM_16")
        self._writer = threading.Thread(target=self._write_audio, name="scribe-audio-writer", daemon=True)
        self._live = threading.Thread(target=self._decode_audio, name="scribe-live-decoder", daemon=True)
        self._writer.start()
        self._live.start()

    def submit(self, samples, status=None):
        chunk = np.asarray(samples, dtype=np.float32).reshape(-1).copy()
        with self._submission_lock:
            if not self._accepting:
                return False
            offset = self.submitted_frames
            self.submitted_frames += len(chunk)
            if status:
                with self._stats_lock:
                    if len(self.input_warnings) < 100:
                        self.input_warnings.append(str(status))
            self.audio_queue.put((offset, chunk))
        return True

    def _manifest(self, final=False):
        payload = self.snapshot()
        payload.update({"started_at": self.started_at.isoformat(),
                        "sample_rate": self.sample_rate, "channels": 1,
                        "finalized": final, "input_warnings": list(self.input_warnings),
                        "live_errors": list(self.live_errors)})
        temporary = self._manifest_path.with_suffix(".json.tmp")
        with self._manifest_lock:
            with temporary.open("w", encoding="utf-8") as output:
                json.dump(payload, output, indent=2)
                output.flush()
                os.fsync(output.fileno())
            os.replace(temporary, self._manifest_path)

    def snapshot(self):
        with self._stats_lock:
            return {
                "submitted_frames": self.submitted_frames,
                "written_frames": self.written_frames,
                "saved_seconds": self.written_frames / self.sample_rate,
                "pending_seconds": max(0, self.submitted_frames - self.written_frames) / self.sample_rate,
                "live_dropped_frames": self.live_dropped_frames,
                "recording_error": self.recording_error,
                "live_errors": list(self.live_errors),
                "input_warnings": list(self.input_warnings),
                "writer_done": self._writer_done.is_set(),
                "live_done": self._live_done.is_set(),
                "writer_heartbeat_age_sec": max(0, time.monotonic() - self.last_write_monotonic),
            }

    def _write_audio(self):
        last_flush = time.monotonic()
        try:
            while True:
                item = self.audio_queue.get()
                if item is self._sentinel:
                    break
                offset, chunk = item
                self._file.write(chunk)
                with self._stats_lock:
                    self.written_frames += len(chunk)
                    self.last_write_monotonic = time.monotonic()
                if self.decoder and not self._abandon_live.is_set():
                    try:
                        self.live_queue.put_nowait((offset, chunk))
                    except queue.Full:
                        with self._stats_lock:
                            self.live_dropped_frames += len(chunk)
                if self.on_level:
                    rms = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) else 0.0
                    try:
                        self.on_level(rms)
                    except Exception as exc:
                        self.live_errors.append(f"Level display: {exc}")
                if time.monotonic() - last_flush >= self.flush_interval:
                    self._file.flush()
                    self._manifest()
                    last_flush = time.monotonic()
            self._file.flush()
        except Exception as exc:
            with self._stats_lock:
                self.recording_error = f"Audio could not be saved: {exc}"
        finally:
            try:
                self._file.close()
            except Exception as exc:
                self.recording_error = self.recording_error or f"Audio close failed: {exc}"
            try:
                self._manifest(final=True)
            except Exception as exc:
                self.recording_error = self.recording_error or f"Recording manifest failed: {exc}"
            self._writer_done.set()

    def _emit(self, buffered, start, end):
        if not buffered or self._abandon_live.is_set():
            return
        audio = np.concatenate(buffered)
        if len(audio) < int(0.1 * self.sample_rate):
            return
        try:
            text = self.decoder(audio).strip()
            if text and not self._abandon_live.is_set():
                record = {
                    "start_sec": round(start / self.sample_rate, 4),
                    "end_sec": round(end / self.sample_rate, 4),
                    "timestamp": (self.started_at + datetime.timedelta(seconds=end / self.sample_rate)).strftime("%H:%M:%S"),
                    "text": text,
                }
                if self.on_record:
                    self.on_record(record)
        except Exception as exc:
            with self._stats_lock:
                if len(self.live_errors) < 100:
                    self.live_errors.append(f"Live transcription failed: {exc}")

    def _decode_audio(self):
        buffered = []
        start = end = expected = 0
        quiet_frames = 0
        buffered_frames = 0
        try:
            while True:
                item = self.live_queue.get()
                if item is self._sentinel:
                    self._emit(buffered, start, end)
                    break
                if self._abandon_live.is_set():
                    buffered = []
                    continue
                offset, chunk = item
                if offset != expected:
                    self._emit(buffered, start, end)
                    buffered = []
                    quiet_frames = buffered_frames = 0
                expected = offset + len(chunk)
                rms = float(np.sqrt(np.mean(chunk ** 2))) if len(chunk) else 0.0
                if rms >= self.threshold or buffered:
                    if not buffered:
                        start = offset
                    buffered.append(chunk)
                    buffered_frames += len(chunk)
                    end = expected
                    quiet_frames = quiet_frames + len(chunk) if rms < self.threshold else 0
                    # Enforce the cap during uninterrupted speech too, not only silence.
                    if quiet_frames >= int(0.65 * self.sample_rate) or buffered_frames >= 12 * self.sample_rate:
                        self._emit(buffered, start, end)
                        buffered = []
                        quiet_frames = buffered_frames = 0
        finally:
            self._live_done.set()

    def stop(self, writer_timeout=30.0, live_timeout=10.0):
        with self._submission_lock:
            self._accepting = False
            if not self._stop_sent:
                self.audio_queue.put(self._sentinel)
                self._stop_sent = True
        if not self._writer_done.wait(writer_timeout):
            raise TimeoutError("Audio writer has not finished draining; recording is NOT finalized")
        if self.recording_error:
            self._abandon_live.set()
            with self.live_queue.mutex:
                self.live_queue.queue.clear()
                self.live_queue.queue.append(self._sentinel)
                self.live_queue.not_empty.notify()
            raise RuntimeError(self.recording_error)
        if self.written_frames != self.submitted_frames:
            raise RuntimeError("Audio frame mismatch; recording is NOT finalized")
        live_complete = self._live_done.is_set()
        if not live_complete:
            try:
                self.live_queue.put(self._sentinel, timeout=live_timeout)
                live_complete = self._live_done.wait(live_timeout)
            except queue.Full:
                live_complete = False
        if not live_complete:
            self._abandon_live.set()
            # The saved WAV is complete. A stalled preview must not hold recording hostage.
            with self.live_queue.mutex:
                self.live_queue.queue.clear()
                self.live_queue.queue.append(self._sentinel)
                self.live_queue.not_empty.notify()
            self.live_errors.append("Live preview did not finish; full audio is saved for offline decoding")
        self._manifest(final=True)
        return self.snapshot()
