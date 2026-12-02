"""Unified One-Click TTRPG Scribe App (Live Stream + Archival Post-Session Refinement)

Full Workflow:
1. Double-click desktop shortcut -> Launches standalone app window.
2. Click "Start Session" -> Records lossless 16kHz audio to sessions/<session_id>/raw_audio.wav
   and transcribes live speech in real time with live speech ticker.
3. Click "Finish Session & Refine" -> Closes audio stream and runs the automated 4-stage post-pipeline:
   - Parakeet TDT v3 + Nemotron-3 8-Speaker Diarization
   - Acoustic Diff & Alignment Engine
   - Frogs-5-skyrim Lore Synthesis & Prompt Assembly
   - Anti-Hallucination Audit & World State Delta
4. Displays Dual-View Results:
   - Tab 1: Refined Chronicle & Speaker-Attributed Dialogue
   - Tab 2: Raw Live Stream Transcript
   - Tab 3: Acoustic Diff & Lore Resolutions
"""

from __future__ import annotations

import argparse
import datetime
import json
import os
import queue
import re
import subprocess
import sys
import threading
import time
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

# Ensure line-buffered UTF-8 console output
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(line_buffering=True, encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(line_buffering=True, encoding="utf-8", errors="replace")

import numpy as np
import sherpa_onnx
import sounddevice as sd
import soundfile as sf
from reliable_capture import ReliableCapture

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "models")
PARAKEET_DIR = os.path.join(MODELS_DIR, "sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8")
PIPELINE_DIR = os.path.join(BASE_DIR, "pipeline")
SESSIONS_DIR = os.path.join(BASE_DIR, "sessions")

SAMPLE_RATE = 16000
os.makedirs(SESSIONS_DIR, exist_ok=True)


class SessionManager:
    def __init__(self):
        self.state = "STANDBY"  # STANDBY, RECORDING, STOPPING, PROCESSING, COMPLETED, ERROR
        self.session_id = ""
        self.session_dir = ""
        self.audio_queue = queue.Queue()
        self.stream = None
        self.wav_file = None
        self.capture = None
        self.recording_error = ""
        self._recognizer_lock = threading.Lock()
        self._finalize_thread = None
        self.selected_device = None

        # Live stats
        self.mic_level = 0.0
        self.is_speaking = False
        self.live_partial_text = ""
        self.live_records = []
        self.energy_threshold = 0.006  # Optimized sensitivity for omnidirectional table mic
        self.session_start_time = 0.0
        self.elapsed_sec = 0
        self.monitor_stream = None

        # Enhanced Processing state & real-time telemetry
        self.processing_step = 0
        self.processing_msg = ""
        self.processing_error = ""
        self.processing_proc = None
        self.processing_canceled = False
        self.last_progress_time = 0.0
        self.processing_telemetry = {
            "stage": 1,
            "stage_name": "Initializing Refinement Pipeline...",
            "overall_pct": 0,
            "stage_pct": 0,
            "current": 0,
            "total": 0,
            "eta_sec": 0,
            "elapsed_sec": 0,
            "speed": "Initializing...",
            "speaker": "",
            "snippet": "",
            "last_update_ts": time.time(),
        }
        self.processing_logs = []

        # Models
        self.parakeet_ready = False
        self.rec = None
        self._lock = threading.RLock()
        # Default to latest session if available
        sessions = self.get_available_sessions()
        if sessions:
            self.session_id = sessions[0]["id"]
            self.session_dir = os.path.join(SESSIONS_DIR, self.session_id)
            status_path = os.path.join(self.session_dir, "processing_status.json")
            if os.path.exists(status_path):
                try:
                    with open(status_path, encoding="utf-8") as saved:
                        status = json.load(saved)
                    if status.get("state") == "ERROR":
                        self.state = "ERROR"
                        self.processing_error = status.get("error", "Post-processing failed")
                        self.processing_msg = status.get("message", "")
                except (OSError, ValueError):
                    pass

        self._load_live_model_async()
        self.start_monitor()

    def start_monitor(self, device_idx: int | None = None):
        """Monitors microphone levels in standby so players can test the omni mic before recording."""
        with self._lock:
            if self.state in ("RECORDING", "STOPPING"):
                return
            if self.monitor_stream:
                try:
                    self.monitor_stream.stop()
                    self.monitor_stream.close()
                except Exception:
                    pass
                self.monitor_stream = None

            actual_device = device_idx if (device_idx is not None and device_idx >= 0) else None
            self.selected_device = actual_device

            def monitor_cb(indata, frames, time_info, status):
                if self.state != "RECORDING":
                    rms = float(np.sqrt(np.mean(indata[:, 0] ** 2)))
                    meter_val = min(100.0, max(0.0, (rms - 0.0005) / 0.035 * 100.0))
                    self.mic_level = round(meter_val, 1)
                    self.is_speaking = rms >= self.energy_threshold

            try:
                self.monitor_stream = sd.InputStream(
                    samplerate=SAMPLE_RATE,
                    channels=1,
                    dtype="float32",
                    blocksize=800,
                    device=actual_device,
                    callback=monitor_cb,
                )
                self.monitor_stream.start()
            except Exception as e:
                print(f"[Mic Monitor Warning] {e}")

    def get_available_sessions(self):
        sessions = []
        if not os.path.exists(SESSIONS_DIR):
            return sessions
        try:
            entries = os.listdir(SESSIONS_DIR)
            for name in entries:
                p = os.path.join(SESSIONS_DIR, name)
                if os.path.isdir(p):
                    has_chronicle = os.path.exists(os.path.join(p, "final_session_chronicle.md"))
                    has_live = os.path.exists(os.path.join(p, "live_nemotron.jsonl"))
                    has_audio = os.path.exists(os.path.join(p, "raw_audio.wav"))
                    if has_chronicle or has_live or has_audio:
                        mtime = os.path.getmtime(p)
                        sessions.append({
                            "id": name,
                            "has_chronicle": has_chronicle,
                            "has_audio": has_audio,
                            "mtime": mtime,
                            "date": datetime.datetime.fromtimestamp(mtime).strftime("%Y-%m-%d %H:%M"),
                        })
            sessions.sort(key=lambda x: x["mtime"], reverse=True)
        except Exception:
            pass
        return sessions

    def _load_live_model_async(self):
        def worker():
            try:
                print("[Engine] Loading Parakeet TDT v3 for live ear...")
                self.rec = sherpa_onnx.OfflineRecognizer.from_transducer(
                    encoder=os.path.join(PARAKEET_DIR, "encoder.int8.onnx"),
                    decoder=os.path.join(PARAKEET_DIR, "decoder.int8.onnx"),
                    joiner=os.path.join(PARAKEET_DIR, "joiner.int8.onnx"),
                    tokens=os.path.join(PARAKEET_DIR, "tokens.txt"),
                    num_threads=4,
                    model_type="nemo_transducer",
                )
                self.parakeet_ready = True
                print("[Engine] Parakeet live recognizer ready.")
            except Exception as e:
                print(f"[Engine Error] Could not load Parakeet: {e}")

        threading.Thread(target=worker, daemon=True).start()

    def get_clean_devices(self, force_reload: bool = False):
        devices = []
        seen = set()
        try:
            if force_reload and self.state != "RECORDING":
                with self._lock:
                    if self.monitor_stream:
                        try:
                            self.monitor_stream.stop()
                            self.monitor_stream.close()
                        except Exception:
                            pass
                        self.monitor_stream = None
                    try:
                        sd._terminate()
                        sd._initialize()
                    except Exception:
                        pass
                self.start_monitor(self.selected_device)

            default_in = sd.default.device[0]
            devs = sd.query_devices()

            default_name = "Default System Microphone"
            if 0 <= default_in < len(devs):
                clean_name = re.sub(r"\s*\(.*?\)", "", devs[default_in]["name"]).strip()
                default_name = f"Default Microphone ({clean_name})"

            devices.append({"id": -1, "name": f"★ {default_name}", "is_default": True})

            for idx, dev in enumerate(devs):
                if dev["max_input_channels"] > 0:
                    api_info = sd.query_hostapis(dev["hostapi"])
                    api_name = api_info["name"]

                    if "WDM-KS" in api_name or "Mapper" in dev["name"]:
                        continue

                    raw_name = dev["name"].strip()
                    cleaned = re.sub(r"^\d+-\s*", "", raw_name)
                    if cleaned in seen:
                        continue
                    seen.add(cleaned)

                    devices.append({
                        "id": idx,
                        "name": f"{cleaned} ({api_name})",
                        "is_default": (idx == default_in),
                    })
        except Exception:
            devices = [{"id": -1, "name": "Default Microphone", "is_default": True}]
        return devices

    def new_session(self):
        """Reset the active view without deleting any archived session files."""
        with self._lock:
            if self.state in ("RECORDING", "STOPPING", "PROCESSING"):
                return False
            if self.capture and not self.capture.snapshot()["writer_done"]:
                return False
            self.state = "STANDBY"
            self.session_id = ""
            self.session_dir = ""
            self.live_records = []
            self.live_partial_text = ""
            self.elapsed_sec = 0
            self.processing_step = 0
            self.processing_msg = ""
            self.processing_error = ""
            self.recording_error = ""
            self.capture = None
            return True

    def start_session(self, session_name: str | None = None, device_idx: int | None = None):
        with self._lock:
            if self.state == "RECORDING":
                return True
            if self.state in ("STOPPING", "PROCESSING"):
                return False
            if self.capture and not self.capture.snapshot()["writer_done"]:
                return False

            if not session_name or not session_name.strip():
                now_str = datetime.datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
                session_name = f"Session_{now_str}"

            # Sanitize session name
            base_id = re.sub(r"[^\w\-]", "_", session_name.strip())
            self.session_id = base_id
            suffix = 2
            while os.path.exists(os.path.join(SESSIONS_DIR, self.session_id)):
                self.session_id = f"{base_id}_{suffix}"
                suffix += 1
            self.session_dir = os.path.join(SESSIONS_DIR, self.session_id)
            os.makedirs(self.session_dir, exist_ok=True)

            actual_device = None
            if device_idx is not None and device_idx >= 0:
                actual_device = device_idx
            self.selected_device = actual_device

            if self.monitor_stream:
                try:
                    self.monitor_stream.stop()
                    self.monitor_stream.close()
                except Exception:
                    pass
                self.monitor_stream = None

            self.live_records = []
            self.recording_error = ""
            self.processing_error = ""
            self.session_start_time = time.time()
            self.elapsed_sec = 0
            session_dir = self.session_dir
            session_id = self.session_id

            def decoder(audio):
                if not self.parakeet_ready or self.rec is None:
                    return ""
                with self._recognizer_lock:
                    speech = self.rec.create_stream()
                    speech.accept_waveform(SAMPLE_RATE, audio)
                    self.rec.decode_stream(speech)
                    return speech.result.text

            def on_record(record):
                # The callback belongs to THIS session, even if a preview finishes late.
                with self._lock:
                    if self.session_id != session_id or self.capture is not capture:
                        return
                    record = dict(record, id=len(self.live_records) + 1)
                    with open(os.path.join(session_dir, "live_nemotron.jsonl"), "a", encoding="utf-8") as log:
                        log.write(json.dumps(record) + "\n")
                        log.flush()
                    self.live_records.append(record)
                    self.live_partial_text = record["text"]

            def on_level(rms):
                if self.session_id == session_id:
                    self.elapsed_sec = int(time.time() - self.session_start_time)
                    self.mic_level = round(min(100.0, max(0.0, (rms - 0.0005) / 0.035 * 100.0)), 1)
                    self.is_speaking = rms >= self.energy_threshold

            def audio_cb(indata, frames, time_info, status):
                capture.submit(indata[:, 0], status)

            capture = None
            try:
                capture = ReliableCapture(session_dir, decoder=decoder, on_record=on_record,
                                          on_level=on_level, threshold=self.energy_threshold)
                self.capture = capture
                self.audio_queue = capture.audio_queue
                self.state = "RECORDING"
                self.stream = sd.InputStream(
                    samplerate=SAMPLE_RATE,
                    channels=1,
                    dtype="float32",
                    blocksize=800,  # 50ms frames
                    device=actual_device,
                    callback=audio_cb,
                )
                self.stream.start()
            except Exception as e:
                self.state = "ERROR"
                self.recording_error = f"Recording could not start: {e}"
                if self.stream:
                    try:
                        self.stream.close()
                    except Exception:
                        pass
                    self.stream = None
                if capture:
                    try:
                        capture.stop()
                    except Exception as close_error:
                        self.recording_error += f"; {close_error}"
                print(f"[Error] Failed to start stream: {e}")
                return False

            print(f"[Engine] Recording started for session: {self.session_id}")
            return True

    def _save_processing_status(self):
        if not self.session_dir:
            return
        path = os.path.join(self.session_dir, "processing_status.json")
        temporary = path + ".tmp"
        with open(temporary, "w", encoding="utf-8") as output:
            json.dump({"state": self.state, "step": self.processing_step,
                       "error": self.processing_error or self.recording_error,
                       "message": self.processing_msg}, output, indent=2)
        os.replace(temporary, path)

    def _finalize_capture(self):
        # Never hold the manager lock while waiting for writer/recognizer callbacks.
        stream, self.stream = self.stream, None
        if stream:
            try:
                stream.stop()
            finally:
                stream.close()
        report = self.capture.stop() if self.capture else {}
        self.elapsed_sec = int(report.get("saved_seconds", self.elapsed_sec))
        self.mic_level = 0.0
        self.is_speaking = False
        self.live_partial_text = ""
        return report

    def shutdown(self):
        """Synchronously save pending audio before normal application exit."""
        if self.capture and not self.capture.snapshot()["writer_done"]:
            self.state = "STOPPING"
            try:
                self._finalize_capture()
                self.state = "STANDBY"
            except Exception as exc:
                self.state = "ERROR"
                self.recording_error = str(exc)
            self._save_processing_status()
        if self.monitor_stream:
            self.monitor_stream.stop()
            self.monitor_stream.close()
            self.monitor_stream = None

    def finish_session_and_process(self, refine=True):
        """Drain archival audio completely before beginning any post-processing."""
        with self._lock:
            if self.state != "RECORDING":
                return False

            self.state = "STOPPING"
            self.processing_step = 1
            self.processing_msg = "Finalizing raw audio recording..."
        def finish_worker():
            try:
                self._finalize_capture()
                self.state = "PROCESSING" if refine else "STANDBY"
                self._save_processing_status()
                if refine:
                    self._run_post_pipeline_worker()
                else:
                    self.processing_msg = "Full audio saved; refinement was not requested."
                    self.start_monitor(self.selected_device)
            except Exception as exc:
                self.state = "ERROR"
                self.recording_error = str(exc)
                self.processing_msg = "Recording could not be finalized; audio must be checked."
                self._save_processing_status()
        self._finalize_thread = threading.Thread(target=finish_worker, name="scribe-finalize", daemon=True)
        self._finalize_thread.start()
        return True

    def cancel_processing(self):
        """Cleanly cancels active post-processing without deleting or corrupting raw audio."""
        with self._lock:
            if self.state != "PROCESSING":
                return False
            self.processing_canceled = True
            if self.processing_proc:
                try:
                    self.processing_proc.terminate()
                except Exception:
                    pass
            self.state = "STANDBY"
            self.processing_msg = "Post-processing cancelled by user. Raw audio safely preserved."
            self.processing_telemetry["snippet"] = "Processing cancelled."
            self.start_monitor(self.selected_device)
            print("[Pipeline] Post-processing cancelled by user.")
            return True

    def _run_substage_with_telemetry(self, cmd: list[str], stage_num: int, stage_name: str, base_pct: float, weight_pct: float):
        self.processing_step = stage_num
        self.processing_msg = f"Starting {stage_name}..."
        self.processing_telemetry["stage"] = stage_num
        self.processing_telemetry["stage_name"] = stage_name
        self.processing_telemetry["stage_pct"] = 0
        self.processing_telemetry["overall_pct"] = int(base_pct)
        self.last_progress_time = time.time()

        proc = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            bufsize=1,
            encoding="utf-8",
            errors="replace",
        )
        self.processing_proc = proc

        for raw_line in iter(proc.stdout.readline, ""):
            line = raw_line.strip()
            if not line:
                continue

            now = time.time()
            self.last_progress_time = now

            if line.startswith("PROGRESS:"):
                try:
                    payload = json.loads(line[len("PROGRESS:"):].strip())
                    stage_pct = payload.get("pct", 0)
                    overall = int(base_pct + (stage_pct / 100.0) * weight_pct)
                    self.processing_telemetry.update({
                        "stage": stage_num,
                        "stage_name": stage_name,
                        "stage_pct": stage_pct,
                        "overall_pct": min(99, max(0, overall)),
                        "current": payload.get("current", 0),
                        "total": payload.get("total", 0),
                        "eta_sec": payload.get("eta_sec", 0),
                        "elapsed_sec": payload.get("elapsed_sec", 0),
                        "speed": payload.get("speed", ""),
                        "speaker": payload.get("speaker", ""),
                        "snippet": payload.get("snippet", ""),
                        "last_update_ts": now,
                    })
                    if payload.get("snippet"):
                        spk = payload.get("speaker", "Speaker")
                        self.processing_msg = f"Turn {payload.get('current')}/{payload.get('total')} [{spk}]: \"{payload.get('snippet')}\""
                except Exception:
                    pass
            else:
                with self._lock:
                    self.processing_logs.append(line)
                    if len(self.processing_logs) > 80:
                        self.processing_logs.pop(0)
                if not line.startswith("=") and len(line) < 140 and "PROGRESS" not in line:
                    self.processing_msg = line

        proc.wait()
        ret = proc.returncode
        self.processing_proc = None

        if self.processing_canceled:
            raise RuntimeError("Post-processing was cancelled by user.")
        if ret != 0:
            raise RuntimeError(f"{stage_name} exited with error code {ret}")

        self.processing_telemetry["overall_pct"] = int(base_pct + weight_pct)
        self.processing_telemetry["stage_pct"] = 100

    def _run_post_pipeline_worker(self):
        py_exe = sys.executable
        sess = self.session_id
        self.processing_canceled = False
        self.processing_logs = []
        self.last_progress_time = time.time()

        try:
            # Stage 1: Parakeet TDT + Diarization (0% to 75% overall weight)
            cmd2 = [py_exe, os.path.join(PIPELINE_DIR, "02_post_decode.py"), "--session", sess]
            self._run_substage_with_telemetry(cmd2, 1, "Parakeet FastConformer & 8-Speaker Diarization", 0.0, 75.0)

            # Stage 2: Acoustic Diff Alignment (75% to 87% overall weight)
            cmd3 = [py_exe, os.path.join(PIPELINE_DIR, "03_diff_aligner.py"), "--session", sess]
            self._run_substage_with_telemetry(cmd3, 2, "Matching Dual-ASR Acoustic Diff & Uncertainties", 75.0, 12.0)

            # Stage 3: Lore Synthesis (87% to 94% overall weight)
            cmd4 = [py_exe, os.path.join(PIPELINE_DIR, "04_llm_synthesizer.py"), "--session", sess]
            self._run_substage_with_telemetry(cmd4, 3, "Ingesting Frogs-5-skyrim Lore & Synthesizing Draft", 87.0, 7.0)

            # Stage 4: Anti-Hallucination Audit (94% to 100% overall weight)
            cmd5 = [py_exe, os.path.join(PIPELINE_DIR, "05_audit_verifier.py"), "--session", sess]
            self._run_substage_with_telemetry(cmd5, 4, "Anti-Hallucination Audit & World State Delta", 94.0, 6.0)

            self.processing_step = 5
            self.processing_msg = "Session refinement complete!"
            self.processing_telemetry["overall_pct"] = 100
            self.processing_telemetry["stage_pct"] = 100
            self.state = "COMPLETED"
            print("[Pipeline] All post-processing stages finished successfully!")

        except Exception as e:
            if self.processing_canceled:
                print("[Pipeline] Post-processing cancelled by user.")
            else:
                self.state = "ERROR"
                self.processing_error = f"Post-processing failed: {e}"
                self.processing_msg = "Raw audio is preserved. Post-processing failed; see the error."
                print(f"[Pipeline Error]: {e}")
        finally:
            self._save_processing_status()
            self.start_monitor(self.selected_device)


HTML_PAGE = r"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>TTRPG Grand Scribe</title>
<style>
  :root {
    --bg-main: #090d16;
    --bg-card: #131b2e;
    --bg-elevated: #1a253f;
    --border: #263554;
    --text-primary: #f8fafc;
    --text-secondary: #94a3b8;
    --accent: #10b981;
    --accent-hover: #34d399;
    --accent-glow: rgba(16, 185, 129, 0.25);
    --danger: #ef4444;
    --spk-0: #10b981;
    --spk-1: #38bdf8;
    --spk-2: #a855f7;
    --spk-3: #f59e0b;
    --spk-4: #ec4899;
    --spk-5: #06b6d4;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; }
  body { background: var(--bg-main); color: var(--text-primary); display: flex; flex-direction: column; height: 100vh; overflow: hidden; }

  /* Header */
  header {
    background: var(--bg-card);
    border-bottom: 1px solid var(--border);
    padding: 10px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .title-group { display: flex; align-items: center; gap: 12px; }
  .logo-badge {
    width: 38px; height: 38px; border-radius: 10px; background: linear-gradient(135deg, #10b981, #3b82f6);
    display: flex; align-items: center; justify-content: center; font-size: 20px; box-shadow: 0 0 16px var(--accent-glow);
  }
  h1 { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
  .subtitle { font-size: 12px; color: var(--text-secondary); display: flex; gap: 8px; align-items: center; }
  .badge { padding: 2px 7px; border-radius: 4px; font-size: 11px; font-weight: 600; text-transform: uppercase; }
  .badge-tag { background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); }

  /* Controls Bar */
  .controls-bar {
    background: var(--bg-card);
    border-bottom: 1px solid var(--border);
    padding: 10px 24px;
    display: flex;
    align-items: center;
    gap: 16px;
    flex-wrap: wrap;
  }
  .session-input {
    background: var(--bg-elevated); color: #fff; border: 1px solid var(--border);
    padding: 8px 12px; border-radius: 8px; font-size: 13px; outline: none; width: 220px;
  }
  select {
    background: var(--bg-elevated); color: #fff; border: 1px solid var(--border);
    padding: 8px 12px; border-radius: 8px; font-size: 13px; outline: none; cursor: pointer; max-width: 280px;
  }

  /* Big Button */
  .btn-action {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 22px; border-radius: 10px; font-size: 14px; font-weight: 700;
    cursor: pointer; border: none; transition: all 0.2s ease;
  }
  .btn-start { background: var(--accent); color: #022c22; box-shadow: 0 4px 14px rgba(16, 185, 129, 0.3); }
  .btn-start:hover { background: var(--accent-hover); transform: translateY(-1px); }
  .btn-finish { background: var(--danger); color: #fff; animation: pulse-red 2s infinite; }
  @keyframes pulse-red {
    0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.6); }
    70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
    100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
  }

  /* Meter */
  .meter-box { display: flex; align-items: center; gap: 8px; font-size: 12px; color: var(--text-secondary); }
  .meter-bar { width: 90px; height: 10px; background: #0b0f19; border-radius: 5px; overflow: hidden; border: 1px solid var(--border); }
  .meter-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #10b981, #f59e0b); transition: width 0.05s ease; }
  .tag-speech { padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: 700; background: #1e293b; color: #64748b; }
  .tag-speech.active { background: rgba(16, 185, 129, 0.25); color: #34d399; border: 1px solid #10b981; }

  /* Toolbar buttons */
  .toolbar-right { margin-left: auto; display: flex; gap: 8px; align-items: center; }
  .btn-tool {
    background: var(--bg-elevated); color: var(--text-primary); border: 1px solid var(--border);
    padding: 7px 12px; border-radius: 8px; font-size: 12px; font-weight: 500; cursor: pointer;
    transition: all 0.15s ease; display: inline-flex; align-items: center; gap: 6px;
  }
  .btn-tool:hover { background: #243354; border-color: #475569; }

  /* Live Ticker Banner */
  .live-ticker {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(59, 130, 246, 0.08));
    border-bottom: 1px solid rgba(16, 185, 129, 0.3);
    padding: 10px 24px; display: flex; align-items: center; gap: 12px;
  }
  .ticker-badge {
    background: #ef4444; color: #fff; font-size: 10px; font-weight: 800; padding: 2px 7px;
    border-radius: 5px; text-transform: uppercase; letter-spacing: 0.05em; animation: blink 1.2s infinite;
  }
  @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
  .ticker-text { font-size: 15px; font-weight: 500; color: #f8fafc; font-style: italic; flex: 1; }
  .ticker-text.idle { color: #64748b; font-style: normal; }

  /* Navigation Tabs (Completed State) */
  .nav-tabs {
    background: var(--bg-card); border-bottom: 1px solid var(--border);
    display: flex; gap: 4px; padding: 0 24px;
  }
  .tab-btn {
    padding: 10px 18px; font-size: 13px; font-weight: 600; color: var(--text-secondary);
    background: none; border: none; border-bottom: 2px solid transparent; cursor: pointer;
    transition: all 0.15s ease;
  }
  .tab-btn:hover { color: #fff; }
  .tab-btn.active { color: #38bdf8; border-bottom-color: #38bdf8; }

  /* Content Panes */
  main { flex: 1; overflow-y: auto; padding: 20px 24px; display: flex; flex-direction: column; gap: 12px; }
  .tab-content { display: none; flex-direction: column; gap: 12px; }
  .tab-content.active { display: flex; }

  /* Transcript formatting */
  .utterance-row { display: flex; gap: 12px; align-items: flex-start; }
  .utterance-time { font-size: 12px; font-family: monospace; color: var(--text-secondary); margin-top: 6px; width: 62px; flex-shrink: 0; }
  .speaker-badge {
    padding: 4px 10px; border-radius: 6px; font-size: 12px; font-weight: 700; flex-shrink: 0;
    background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4);
  }
  .utterance-text {
    flex: 1; font-size: 15px; line-height: 1.5; color: var(--text-primary);
    background: var(--bg-card); padding: 10px 16px; border-radius: 8px; border: 1px solid var(--border);
  }

  /* Refined View / Markdown */
  .markdown-body {
    background: var(--bg-card); border: 1px solid var(--border); border-radius: 10px;
    padding: 24px; line-height: 1.65; font-size: 15px;
  }
  .markdown-body h1 { font-size: 22px; margin-bottom: 16px; color: #38bdf8; border-bottom: 1px solid var(--border); padding-bottom: 8px; }
  .markdown-body h2 { font-size: 18px; margin: 20px 0 10px 0; color: #34d399; }
  .markdown-body p { margin-bottom: 12px; }
  .markdown-body ul { margin: 0 0 12px 20px; }
  .markdown-body blockquote {
    border-left: 3px solid #38bdf8; padding-left: 12px; margin: 12px 0; color: #cbd5e1; font-style: italic;
  }

  /* Processing Banner (Persistent when minimized) */
  .processing-banner {
    background: linear-gradient(135deg, rgba(2, 132, 199, 0.2), rgba(16, 185, 129, 0.15));
    border-bottom: 1px solid rgba(56, 189, 248, 0.4);
    padding: 8px 24px;
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }
  .proc-banner-left { display: flex; align-items: center; gap: 10px; font-size: 13px; }
  .proc-banner-right { display: flex; align-items: center; gap: 8px; }

  /* Processing Overlay Modal */
  .overlay-modal {
    position: fixed; inset: 0; background: rgba(9, 13, 22, 0.88); backdrop-filter: blur(4px);
    display: none; align-items: center; justify-content: center; z-index: 100;
  }
  .modal-card-lg {
    width: 720px;
    max-width: 94vw;
    background: #0d1527;
    border: 1px solid #1e2e4a;
    border-radius: 18px;
    padding: 24px 28px;
    box-shadow: 0 25px 60px rgba(0,0,0,0.8);
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .modal-header { display: flex; justify-content: space-between; align-items: flex-start; }
  .modal-title-group h2 { font-size: 18px; color: #fff; margin-bottom: 2px; display: flex; align-items: center; gap: 8px; }
  .modal-subtitle { font-size: 12px; color: var(--text-secondary); }
  .modal-header-actions { display: flex; align-items: center; gap: 12px; }

  .heartbeat-pill {
    background: #080d1a; border: 1px solid #1e293b; border-radius: 20px;
    padding: 4px 10px; font-size: 11px; font-weight: 600; display: flex; align-items: center; gap: 6px;
  }
  .pulse-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; }
  .pulse-dot.green { background: #10b981; box-shadow: 0 0 8px #10b981; animation: pulse-green 1.5s infinite; }
  .pulse-dot.amber { background: #f59e0b; box-shadow: 0 0 8px #f59e0b; animation: pulse-amber 1.2s infinite; }
  .pulse-dot.red { background: #ef4444; box-shadow: 0 0 8px #ef4444; }
  @keyframes pulse-green { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.4; transform: scale(0.85); } }
  @keyframes pulse-amber { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.3; transform: scale(0.85); } }

  .btn-icon-close { background: none; border: none; color: #94a3b8; font-size: 16px; cursor: pointer; padding: 4px; border-radius: 4px; }
  .btn-icon-close:hover { color: #fff; background: #1e293b; }

  /* Progress Section */
  .proc-progress-section { display: flex; flex-direction: column; gap: 8px; }
  .proc-progress-header { display: flex; justify-content: space-between; align-items: center; font-size: 13px; }
  .proc-stage-title { font-weight: 700; color: #38bdf8; }
  .badge-pct { background: rgba(56, 189, 248, 0.15); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.3); padding: 3px 8px; border-radius: 6px; font-weight: 700; font-size: 12px; }
  .progress-bar-track { height: 12px; background: #060a14; border-radius: 6px; overflow: hidden; border: 1px solid #1e293b; position: relative; }
  .progress-bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #10b981, #06b6d4, #3b82f6); border-radius: 6px; transition: width 0.25s ease; box-shadow: 0 0 10px rgba(6, 182, 212, 0.5); }

  .proc-stats-row {
    display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; font-size: 11.5px;
    background: #070d1a; padding: 8px 12px; border-radius: 8px; border: 1px solid #1a253c;
  }
  .proc-stat { color: var(--text-secondary); display: flex; flex-direction: column; gap: 2px; }
  .proc-stat strong { color: #f8fafc; font-size: 12px; }

  /* Current Turn Telemetry Card */
  .proc-telemetry-card {
    background: linear-gradient(135deg, rgba(56, 189, 248, 0.08), rgba(16, 185, 129, 0.05));
    border: 1px solid rgba(56, 189, 248, 0.25); border-radius: 10px; padding: 10px 14px;
    display: flex; flex-direction: column; gap: 4px;
  }
  .telemetry-card-header { display: flex; justify-content: space-between; align-items: center; font-size: 11px; color: #94a3b8; }
  .speaker-badge-sm { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 4px; background: rgba(56, 189, 248, 0.2); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.4); }
  .telemetry-snippet { font-size: 13.5px; color: #f1f5f9; font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  /* Step Grid */
  .step-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .step-card {
    background: #0f182c; border: 1px solid #1e293b; border-radius: 8px; padding: 8px 10px;
    display: flex; align-items: center; gap: 8px; transition: all 0.2s;
  }
  .step-card.active { border-color: #38bdf8; background: rgba(56, 189, 248, 0.12); box-shadow: 0 0 10px rgba(56, 189, 248, 0.2); }
  .step-card.done { border-color: #10b981; background: rgba(16, 185, 129, 0.1); }
  .step-card.pending { opacity: 0.55; }
  .step-card-num {
    width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
    font-size: 11px; font-weight: 700; background: #1e293b; color: #94a3b8; flex-shrink: 0;
  }
  .step-card.active .step-card-num { background: #38bdf8; color: #022c22; animation: spin 1.2s linear infinite; }
  .step-card.done .step-card-num { background: #10b981; color: #022c22; }
  .step-card-info { overflow: hidden; }
  .step-card-name { font-size: 11px; font-weight: 600; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .step-card-sub { font-size: 9.5px; color: #64748b; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  /* Terminal Stream */
  .terminal-section { display: flex; flex-direction: column; gap: 4px; }
  .terminal-header { display: flex; justify-content: space-between; font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
  .terminal-box {
    background: #050811; border: 1px solid #1a2336; border-radius: 8px; padding: 10px 12px;
    font-family: "Cascadia Code", Consolas, "Courier New", monospace; font-size: 11px; height: 120px;
    overflow-y: auto; color: #94a3b8; line-height: 1.45; scroll-behavior: smooth;
  }
  .term-line { white-space: pre-wrap; word-break: break-all; margin-bottom: 2px; }
  .term-line.info { color: #38bdf8; }
  .term-line.success { color: #34d399; }
  .term-line.turn { color: #f1f5f9; }

  /* Modal Footer */
  .modal-footer { display: flex; justify-content: space-between; align-items: center; padding-top: 4px; border-top: 1px solid #1a253c; }
  .modal-footer-note { font-size: 11.5px; color: #64748b; }
  .modal-footer-buttons { display: flex; gap: 8px; }
  .btn-danger-soft { background: rgba(239, 68, 68, 0.15); color: #f87171; border-color: rgba(239, 68, 68, 0.3); }
  .btn-danger-soft:hover { background: rgba(239, 68, 68, 0.3); color: #fca5a5; }
  .btn-tool-sm {
    background: var(--bg-elevated); color: var(--text-primary); border: 1px solid var(--border);
    padding: 5px 10px; border-radius: 6px; font-size: 11.5px; font-weight: 600; cursor: pointer;
    transition: all 0.15s ease;
  }
  .btn-tool-sm:hover { background: #243354; border-color: #475569; }

  footer {
    background: var(--bg-card); border-top: 1px solid var(--border); padding: 8px 24px;
    display: flex; justify-content: space-between; font-size: 12px; color: var(--text-secondary);
  }
</style>
</head>
<body>

<header>
  <div class="title-group">
    <div class="logo-badge">⚔️</div>
    <div>
      <h1>TTRPG Grand Scribe</h1>
      <div class="subtitle">
        <span>Dual-ASR Engine</span>
        <span class="badge badge-tag">Nemotron Streaming</span>
        <span class="badge badge-tag">Parakeet TDT + Diarization</span>
      </div>
    </div>
</header>

<div class="processing-banner" id="proc-banner">
  <div class="proc-banner-left">
    <span class="ticker-badge" style="background:#0284c7;">POST-PROCESSING</span>
    <span class="pulse-dot green" id="banner-pulse"></span>
    <span id="banner-summary" style="font-weight:600; color:#f8fafc;">Stage 1/4: Parakeet & Diarization [0%]</span>
    <span id="banner-sub" style="color:#94a3b8; font-size:12px;">• Turn 0/0 • ETA Calculating...</span>
  </div>
  <div class="proc-banner-right">
    <button class="btn-tool-sm" onclick="toggleModalMin(false)">🔍 View Details</button>
    <button class="btn-tool-sm btn-danger-soft" onclick="cancelProcessing()">⏹ Cancel</button>
  </div>
</div>

<div class="controls-bar">
  <select id="session-history-select" onchange="onSelectSession(this.value)" title="Browse Session Archive" style="background:var(--bg-elevated); color:#38bdf8; border:1px solid var(--border); padding:8px 12px; border-radius:8px; font-size:13px; outline:none; cursor:pointer; font-weight:600; max-width:280px;"></select>

  <input id="session-input" class="session-input" placeholder="New Session Name" />
  <button id="new-session-btn" class="btn-tool" onclick="newSession()" title="Clear the view and prepare a new session; saved sessions are kept">New Session / Clear View</button>

  <button id="main-btn" class="btn-action btn-start" onclick="toggleSession()">
    <span id="btn-icon">▶</span>
    <span id="btn-text">Start Session (Record & Live Scribe)</span>
  </button>
  <button id="save-only-btn" class="btn-tool" onclick="saveRecordingOnly()" disabled>Save recording only</button>

  <select id="mic-select" onchange="onDeviceChange(this.value)" title="Select Table Microphone"></select>
  <button class="btn-tool" onclick="refreshDevices()" title="Refresh connected microphones">🔄 Refresh Mics</button>

  <div class="meter-box">
    <span>Mic:</span>
    <div class="meter-bar">
      <div id="meter-fill" class="meter-fill"></div>
    </div>
    <span id="speech-tag" class="tag-speech">SILENT</span>
  </div>

  <div class="toolbar-right">
    <button class="btn-tool" onclick="copyActiveTab()">📋 Copy Tab</button>
    <button class="btn-tool" onclick="downloadChronicle()">💾 Save .MD</button>
    <button class="btn-tool" onclick="openSessionFolder()">📂 Session Folder</button>
  </div>
</div>

<div class="live-ticker" id="live-ticker">
  <span class="ticker-badge" id="ticker-badge" style="display:none;">LIVE</span>
  <span class="ticker-text idle" id="ticker-text">Standby. Click "Start Session" to begin recording raw audio and streaming live dialogue.</span>
</div>
<div id="capture-health" role="status" style="padding:8px 24px;color:#94a3b8;background:#131b2e;">Audio archive status will appear here while recording.</div>

<div class="nav-tabs" id="nav-tabs" style="display:none;">
  <button class="tab-btn active" onclick="switchTab('refined')">📖 Refined Chronicle & Dialogue</button>
  <button class="tab-btn" onclick="switchTab('live')">⚡ Live Stream Transcript</button>
  <button class="tab-btn" onclick="switchTab('diff')">🔍 Acoustic Diff & Lore Resolutions</button>
</div>

<main id="main-view">
  <!-- Tab 1: Refined Chronicle -->
  <div id="tab-refined" class="tab-content">
    <div class="markdown-body" id="refined-body">
      <h3>No session processed yet.</h3>
      <p>Record your tabletop session, then click <strong>"Finish Session & Refine"</strong> to automatically produce the canonical chronicle.</p>
    </div>
  </div>

  <!-- Tab 2: Live Stream -->
  <div id="tab-live" class="tab-content active">
    <!-- Live utterances appended here -->
  </div>

  <!-- Tab 3: Acoustic Diff -->
  <div id="tab-diff" class="tab-content">
    <div class="markdown-body" id="diff-body">
      <h3>Acoustic Diff Standby</h3>
      <p>Acoustic differences between Nemotron and Parakeet will appear here after post-processing.</p>
    </div>
  </div>
</main>

<!-- Processing Modal Overlay -->
<div class="overlay-modal" id="proc-modal">
  <div class="modal-card-lg">
    <div class="modal-header">
      <div class="modal-title-group">
        <h2>⚡ Refining Session Chronicle</h2>
        <span class="modal-subtitle" id="proc-session-subtitle">Session In Progress</span>
      </div>
      <div class="modal-header-actions">
        <div class="heartbeat-pill" id="proc-heartbeat-pill">
          <span class="pulse-dot green" id="proc-pulse-dot"></span>
          <span id="proc-pulse-text">Engine Active</span>
        </div>
        <button class="btn-icon-close" onclick="toggleModalMin(true)" title="Run in background">🗕</button>
      </div>
    </div>

    <!-- Main Progress Section -->
    <div class="proc-progress-section">
      <div class="proc-progress-header">
        <span id="proc-stage-title" class="proc-stage-title">Stage 1 of 4: Parakeet & 8-Speaker Diarization</span>
        <span id="proc-pct-badge" class="badge-pct">0% Overall</span>
      </div>
      <div class="progress-bar-track">
        <div id="proc-progress-fill" class="progress-bar-fill"></div>
      </div>
      <div class="proc-stats-row">
        <div class="proc-stat"><span class="stat-label">Turns Decoded:</span> <strong id="proc-turn-count">0 / 0 (0%)</strong></div>
        <div class="proc-stat"><span class="stat-label">Inference Speed:</span> <strong id="proc-speed">--</strong></div>
        <div class="proc-stat"><span class="stat-label">Elapsed:</span> <strong id="proc-elapsed">00:00</strong></div>
        <div class="proc-stat"><span class="stat-label">Remaining:</span> <strong id="proc-eta">Calculating...</strong></div>
      </div>
    </div>

    <!-- Active Turn Telemetry Card -->
    <div class="proc-telemetry-card" id="proc-telemetry-card">
      <div class="telemetry-card-header">
        <span class="telemetry-card-title">🎙️ Current Turn In Progress:</span>
        <span id="proc-live-speaker" class="speaker-badge-sm">Speaker --</span>
      </div>
      <div id="proc-live-snippet" class="telemetry-snippet">"Initializing engine pipeline..."</div>
    </div>

    <!-- Stepper List -->
    <div class="step-grid">
      <div class="step-card" id="step-1">
        <div class="step-card-num">1</div>
        <div class="step-card-info">
          <div class="step-card-name">Parakeet & Diarization</div>
          <div class="step-card-sub" id="step-sub-1">FastConformer + Sortformer</div>
        </div>
      </div>
      <div class="step-card pending" id="step-2">
        <div class="step-card-num">2</div>
        <div class="step-card-info">
          <div class="step-card-name">Dual-ASR Acoustic Diff</div>
          <div class="step-card-sub" id="step-sub-2">Cross-model token alignment</div>
        </div>
      </div>
      <div class="step-card pending" id="step-3">
        <div class="step-card-num">3</div>
        <div class="step-card-info">
          <div class="step-card-name">Frogs Lore Synthesis</div>
          <div class="step-card-sub" id="step-sub-3">Glossary entity grounding</div>
        </div>
      </div>
      <div class="step-card pending" id="step-4">
        <div class="step-card-num">4</div>
        <div class="step-card-info">
          <div class="step-card-name">Anti-Hallucination Audit</div>
          <div class="step-card-sub" id="step-sub-4">Acoustic ground truth seal</div>
        </div>
      </div>
    </div>

    <!-- Live Terminal Console Stream -->
    <div class="terminal-section">
      <div class="terminal-header">
        <span>💻 Live Engine Terminal Stream</span>
        <span id="proc-terminal-status" style="font-size:11px; color:#64748b;">Streaming stdout</span>
      </div>
      <div class="terminal-box" id="proc-log-terminal">
        <div class="term-line info">> Post-processing engine initialized.</div>
      </div>
    </div>

    <!-- Footer Controls -->
    <div class="modal-footer">
      <div class="modal-footer-note">
        🔒 Raw 16kHz PCM audio is safely saved on disk in sessions/<span id="proc-footer-sess">raw_audio.wav</span>.
      </div>
      <div class="modal-footer-buttons">
        <button class="btn-tool" onclick="toggleModalMin(true)">🗕 Run in Background</button>
        <button class="btn-tool btn-danger-soft" onclick="cancelProcessing()">⏹ Cancel Processing</button>
      </div>
    </div>
  </div>
</div>

<footer>
  <div id="footer-left">Status: Standby | Timer: 00:00:00</div>
  <div id="footer-right">Raw Audio: Lossless 16kHz PCM</div>
</footer>

<script>
let state = 'STANDBY';
let currentSession = '';
let lastId = 0;
let devicesLoaded = false;
let sessionsLoaded = false;
let activeTab = 'refined';
let newSessionMode = false;
let viewVersion = 0;
let modalMinimized = false;

function formatSeconds(sec) {
  if (!sec || isNaN(sec)) return "00:00";
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(Math.floor(sec % 60)).padStart(2, '0');
  return `${m}:${s}`;
}

function toggleModalMin(minimized) {
  modalMinimized = minimized;
  const procModal = document.getElementById('proc-modal');
  const procBanner = document.getElementById('proc-banner');
  if (state === 'PROCESSING') {
    if (modalMinimized) {
      procModal.style.display = 'none';
      procBanner.style.display = 'flex';
    } else {
      procModal.style.display = 'flex';
      procBanner.style.display = 'none';
    }
  }
}

async function cancelProcessing() {
  if (confirm("Cancel session post-processing? Your raw audio file (raw_audio.wav) will remain safely intact on disk.")) {
    try {
      await fetch('/api/cancel_processing', { method: 'POST' });
      modalMinimized = false;
      document.getElementById('proc-modal').style.display = 'none';
      document.getElementById('proc-banner').style.display = 'none';
      await updateStatus();
    } catch (e) {
      console.error("Cancel error", e);
    }
  }
}

function clearSessionView() {
  viewVersion++;
  lastId = 0;
  window.loadedSessionResults = null;
  document.getElementById('tab-live').innerHTML = '';
  document.getElementById('refined-body').textContent = 'No session processed yet.';
  document.getElementById('diff-body').textContent = 'Acoustic Diff Standby';
  document.getElementById('ticker-badge').style.display = 'none';
  document.getElementById('ticker-text').className = 'ticker-text idle';
  document.getElementById('ticker-text').textContent = 'Ready for a new session. Choose a name and click Start Session.';
  document.getElementById('footer-left').textContent = 'Status: Standby | Timer: 00:00:00';
  document.getElementById('nav-tabs').style.display = 'none';
  switchTab('live');
}

async function newSession() {
  if (state === 'RECORDING' || state === 'PROCESSING') return;
  const res = await fetch('/api/new_session', { method: 'POST' });
  const result = await res.json();
  if (!result.success) {
    alert('Finish the active recording or processing before preparing a new session.');
    return;
  }
  newSessionMode = true;
  currentSession = '';
  sessionsLoaded = false;
  document.getElementById('session-input').value = '';
  clearSessionView();
  await updateStatus();
  document.getElementById('session-input').focus();
}

function onSelectSession(val) {
  if (!val) { newSession(); return; }
  if (val) {
    newSessionMode = false;
    viewVersion++;
    currentSession = val;
    window.loadedSessionResults = val;
    loadSessionResults(val);
  }
}

async function onDeviceChange(val) {
  try {
    await fetch('/api/select_device', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ device: parseInt(val) })
    });
  } catch (e) {
    console.error("Device select error", e);
  }
}

async function refreshDevices() {
  try {
    const res = await fetch('/api/refresh_devices', { method: 'POST' });
    const select = document.getElementById('mic-select');
    if (select) {
      select.dataset.key = '';
    }
    await updateStatus();
  } catch (e) {
    console.error("Refresh devices error", e);
  }
}

async function updateStatus() {
  const version = viewVersion;
  try {
    const res = await fetch('/api/status');
    const data = await res.json();
    if (version !== viewVersion) return;

    state = data.state;
    if (!currentSession || state === 'RECORDING') {
      currentSession = data.session_id;
    }

    // Controls
    const btn = document.getElementById('main-btn');
    const icon = document.getElementById('btn-icon');
    const text = document.getElementById('btn-text');
    const tickerBadge = document.getElementById('ticker-badge');
    const tickerText = document.getElementById('ticker-text');
    const speechTag = document.getElementById('speech-tag');
    const meterFill = document.getElementById('meter-fill');
    const procModal = document.getElementById('proc-modal');
    const navTabs = document.getElementById('nav-tabs');
    const busy = ['RECORDING', 'STOPPING', 'PROCESSING'].includes(state);
    document.getElementById('save-only-btn').disabled = state !== 'RECORDING';
    document.getElementById('new-session-btn').disabled = busy;
    document.getElementById('session-history-select').disabled = busy;
    const capture = data.capture_health || {};
    const health = document.getElementById('capture-health');
    const recordingError = data.recording_error || capture.recording_error;
    health.style.color = recordingError ? '#f87171' : '#94a3b8';
    if (recordingError) {
      health.textContent = 'RECORDING ERROR: ' + recordingError;
    } else if (capture.saved_seconds !== undefined) {
      health.textContent = `Saved audio: ${formatSeconds(capture.saved_seconds)} | Unwritten: ${(capture.pending_seconds || 0).toFixed(2)}s`;
      if ((capture.live_errors || []).length || capture.live_dropped_frames) {
        health.textContent += ' | Live preview incomplete; use the saved audio.';
      }
      if ((capture.input_warnings || []).length) {
        health.textContent += ' | MICROPHONE WARNING: ' + capture.input_warnings[capture.input_warnings.length - 1];
        health.style.color = '#f59e0b';
      }
    }

    meterFill.style.width = Math.min(100, data.mic_level || 0) + '%';

    // Populate session history dropdown
    if (data.available_sessions && data.available_sessions.length > 0) {
      const sessSelect = document.getElementById('session-history-select');
      if (!sessionsLoaded || sessSelect.options.length !== data.available_sessions.length + 1) {
        sessSelect.innerHTML = '';
        sessSelect.appendChild(new Option('New session', '', false, newSessionMode));
        data.available_sessions.forEach(s => {
          const opt = document.createElement('option');
          opt.value = s.id;
          opt.innerText = `📂 ${s.id} (${s.date})`;
          if (s.id === currentSession) opt.selected = true;
          sessSelect.appendChild(opt);
        });
        sessionsLoaded = true;
      }

      // Auto-load most recent completed session on startup if standby
      if (state === 'STANDBY' && !newSessionMode && !window.loadedSessionResults) {
        const topSess = data.session_id || data.available_sessions[0].id;
        window.loadedSessionResults = topSess;
        currentSession = topSess;
        loadSessionResults(topSess);
      }
    }

    if (state === 'STOPPING') {
      btn.className = 'btn-action btn-finish';
      text.innerText = 'Saving ALL queued audio...';
      tickerText.textContent = 'Finalizing the audio archive before post-processing. Keep this app open.';
      tickerBadge.style.display = 'none';
      procModal.style.display = 'none';
      document.getElementById('proc-banner').style.display = 'none';
    } else if (state === 'ERROR') {
      btn.className = 'btn-action btn-start';
      icon.innerText = '▶';
      text.innerText = 'Start New Session';
      procModal.style.display = 'none';
      document.getElementById('proc-banner').style.display = 'none';
      tickerBadge.style.display = 'none';
      tickerText.className = 'ticker-text';
      tickerText.style.color = '#f87171';
      tickerText.textContent = 'FAILED: ' + (data.recording_error || data.processing_error || 'Check session files.');
      document.getElementById('footer-left').textContent = 'ERROR | Session: ' + currentSession;
    } else if (state === 'RECORDING') {
      btn.className = 'btn-action btn-finish';
      icon.innerText = '⏹';
      text.innerText = 'Finish Session & Refine Transcript';
      procModal.style.display = 'none';

      const sec = data.elapsed_sec || 0;
      const h = String(Math.floor(sec/3600)).padStart(2, '0');
      const m = String(Math.floor((sec%3600)/60)).padStart(2, '0');
      const s = String(sec%60).padStart(2, '0');
      document.getElementById('footer-left').innerText = `🔴 RECORDING LIVE | Timer: ${h}:${m}:${s}`;

      if (data.is_speaking) {
        speechTag.className = 'tag-speech active';
        speechTag.innerText = 'HEARING SPEECH';
        tickerBadge.style.display = 'inline-block';
      } else {
        speechTag.className = 'tag-speech';
        speechTag.innerText = 'SILENT';
      }

      if (data.live_partial && data.live_partial.trim()) {
        tickerText.className = 'ticker-text';
        tickerText.innerText = `"${data.live_partial}"`;
      } else if (!data.is_speaking) {
        tickerText.className = 'ticker-text idle';
        tickerText.innerText = 'Listening for players/DM speaking...';
      }

    } else if (state === 'PROCESSING') {
      const procBanner = document.getElementById('proc-banner');
      if (modalMinimized) {
        procModal.style.display = 'none';
        procBanner.style.display = 'flex';
      } else {
        procModal.style.display = 'flex';
        procBanner.style.display = 'none';
      }
      btn.className = 'btn-action btn-finish';
      text.innerText = 'Processing Session...';

      const tel = data.processing_telemetry || {};
      const overallPct = Math.min(100, Math.max(0, tel.overall_pct || 0));
      const stagePct = tel.stage_pct || 0;
      const currentTurn = tel.current || 0;
      const totalTurns = tel.total || 0;
      const step = tel.stage || data.processing_step || 1;
      const stageName = tel.stage_name || data.processing_msg || 'Processing Session...';
      const spk = tel.speaker || 'Speaker';
      const snippet = tel.snippet || data.processing_msg || '';
      const etaSec = tel.eta_sec || 0;
      const elapsedSec = tel.elapsed_sec || 0;
      const speedStr = tel.speed || '--';
      const heartbeatAge = tel.heartbeat_age_sec !== undefined ? tel.heartbeat_age_sec : 0;
      const isStalled = tel.is_stalled || false;

      // Update progress bar & overall percentage
      document.getElementById('proc-progress-fill').style.width = overallPct + '%';
      document.getElementById('proc-pct-badge').innerText = overallPct + '% Overall';
      document.getElementById('proc-stage-title').innerText = `Stage ${step} of 4: ${stageName}`;

      // Update stats row
      document.getElementById('proc-turn-count').innerText = `${currentTurn} / ${totalTurns} (${stagePct}%)`;
      document.getElementById('proc-speed').innerText = speedStr;
      document.getElementById('proc-elapsed').innerText = formatSeconds(elapsedSec);

      let etaDisplay = 'Calculating...';
      if (etaSec > 60) {
        etaDisplay = `~${Math.floor(etaSec / 60)}m ${etaSec % 60}s`;
      } else if (etaSec > 0) {
        etaDisplay = `~${etaSec}s`;
      } else if (overallPct >= 95) {
        etaDisplay = 'Wrapping up...';
      }
      document.getElementById('proc-eta').innerText = etaDisplay;

      // Live Telemetry Box
      document.getElementById('proc-live-speaker').innerText = spk;
      document.getElementById('proc-live-snippet').innerText = snippet ? `"${snippet}"` : 'Processing acoustic turn...';

      // Heartbeat pulse indicator & stall detection
      const pulseDot = document.getElementById('proc-pulse-dot');
      const pulseText = document.getElementById('proc-pulse-text');
      const bannerPulse = document.getElementById('banner-pulse');
      if (isStalled) {
        pulseDot.className = 'pulse-dot red';
        pulseText.innerText = `⚠️ Inactive for ${Math.round(heartbeatAge)}s`;
        pulseText.style.color = '#ef4444';
        bannerPulse.className = 'pulse-dot red';
      } else if (heartbeatAge > 12) {
        pulseDot.className = 'pulse-dot amber';
        pulseText.innerText = `🟡 Busy (${Math.round(heartbeatAge)}s elapsed)`;
        pulseText.style.color = '#f59e0b';
        bannerPulse.className = 'pulse-dot amber';
      } else {
        pulseDot.className = 'pulse-dot green';
        pulseText.innerText = `● Active (${heartbeatAge < 1 ? '<1s' : Math.round(heartbeatAge) + 's'} ago)`;
        pulseText.style.color = '#34d399';
        bannerPulse.className = 'pulse-dot green';
      }

      // Update Stepper Cards (1 to 4)
      for (let i = 1; i <= 4; i++) {
        const card = document.getElementById(`step-${i}`);
        const sub = document.getElementById(`step-sub-${i}`);
        if (card) {
          if (i < step) {
            card.className = 'step-card done';
            card.querySelector('.step-card-num').innerText = '✓';
            if (sub && i === 1) sub.innerText = 'Completed';
          } else if (i === step) {
            card.className = 'step-card active';
            card.querySelector('.step-card-num').innerText = i;
            if (sub) sub.innerText = `In progress (${stagePct}%)`;
          } else {
            card.className = 'step-card pending';
            card.querySelector('.step-card-num').innerText = i;
          }
        }
      }

      // Live Terminal Stream
      if (data.processing_logs && data.processing_logs.length > 0) {
        const term = document.getElementById('proc-log-terminal');
        const linesHtml = data.processing_logs.map(l => {
          let cls = 'term-line';
          if (l.includes('[✓]') || l.includes('Complete')) cls += ' success';
          else if (l.includes('[*]') || l.includes('PROGRESS')) cls += ' info';
          else if (l.includes('Turn')) cls += ' turn';
          return `<div class="${cls}">${escapeHtml(l)}</div>`;
        }).join('');
        term.innerHTML = linesHtml;
        term.scrollTop = term.scrollHeight;
      }

      // Update Banner text (when minimized)
      document.getElementById('banner-summary').innerText = `Stage ${step}/4: ${stageName} [${overallPct}%]`;
      document.getElementById('banner-sub').innerText = `• Turn ${currentTurn}/${totalTurns} • ETA ${etaDisplay} • ${spk}: "${snippet.substring(0, 30)}..."`;

      // Update footer / subtitle session
      document.getElementById('proc-session-subtitle').innerText = 'Session: ' + currentSession;
      document.getElementById('proc-footer-sess').innerText = currentSession + '/raw_audio.wav';

    } else if (state === 'COMPLETED') {
      procModal.style.display = 'none';
      document.getElementById('proc-banner').style.display = 'none';
      modalMinimized = false;
      btn.className = 'btn-action btn-start';
      icon.innerText = '▶';
      text.innerText = 'Start New Session';
      navTabs.style.display = 'flex';
      tickerBadge.style.display = 'none';
      tickerText.className = 'ticker-text idle';
      tickerText.innerText = `Session ${currentSession}: processing finished. Review the transcript; it is not verified canon.`;
      document.getElementById('footer-left').innerText = `✓ COMPLETED | Session: ${currentSession}`;
      
      // Load completed results once
      if (!window.loadedSessionResults || window.loadedSessionResults !== currentSession) {
        loadSessionResults(currentSession);
        window.loadedSessionResults = currentSession;
        switchTab('refined');
      }

    } else {
      // STANDBY
      btn.className = 'btn-action btn-start';
      icon.innerText = '▶';
      text.innerText = 'Start Session (Record & Live Scribe)';
      procModal.style.display = 'none';
      document.getElementById('proc-banner').style.display = 'none';
      modalMinimized = false;

      if (data.is_speaking) {
        speechTag.className = 'tag-speech active';
        speechTag.innerText = 'TEST: VOICE HEARD';
      } else {
        speechTag.className = 'tag-speech';
        speechTag.innerText = 'STANDBY';
      }
    }

    // Dynamic microphone list update (auto-updates when USB omni mic is plugged in)
    if (data.devices && data.devices.length > 0) {
      const select = document.getElementById('mic-select');
      const devKey = data.devices.map(d => d.id + ':' + d.name).join('|');
      if (select.dataset.key !== devKey) {
        const curVal = select.value;
        const chosen = (curVal !== '') ? curVal : (data.selected_device !== null && data.selected_device !== undefined ? String(data.selected_device) : '');
        select.innerHTML = '';
        data.devices.forEach(d => {
          const opt = document.createElement('option');
          opt.value = d.id;
          opt.innerText = d.name;
          if (chosen !== '' && String(d.id) === chosen) opt.selected = true;
          else if (chosen === '' && d.is_default) opt.selected = true;
          select.appendChild(opt);
        });
        select.dataset.key = devKey;
      }
    }

    // Fetch live stream utterances
    if (state === 'RECORDING') {
      fetchLiveUtterances();
    }
  } catch (e) {
    console.error("Status error", e);
  }
}

async function fetchLiveUtterances() {
  const version = viewVersion;
  try {
    const res = await fetch(`/api/live_transcript?since=${lastId}`);
    const items = await res.json();
    if (version !== viewVersion) return;
    if (items.length > 0) {
      const liveTab = document.getElementById('tab-live');
      items.forEach(item => {
        lastId = Math.max(lastId, item.id);
        const row = document.createElement('div');
        row.className = 'utterance-row';
        row.innerHTML = `
          <div class="utterance-time">[${item.timestamp}]</div>
          <span class="speaker-badge">Live Ear</span>
          <div class="utterance-text">${escapeHtml(item.text)}</div>
        `;
        liveTab.appendChild(row);
      });
      liveTab.scrollTop = liveTab.scrollHeight;
    }
  } catch (e) {}
}

async function loadSessionResults(sessionId) {
  const version = viewVersion;
  try {
    currentSession = sessionId;
    const res = await fetch(`/api/session_results?session=${sessionId}`);
    const data = await res.json();
    if (version !== viewVersion) return;

    if (data.refined_chronicle) {
      document.getElementById('refined-body').innerHTML = formatMarkdownToHtml(data.refined_chronicle);
    }
    if (data.diff_summary) {
      document.getElementById('diff-body').innerHTML = formatMarkdownToHtml(data.diff_summary);
    }

    // Load live session turns into live tab
    const resLive = await fetch(`/api/session_live?session=${sessionId}`);
    const liveItems = await resLive.json();
    if (version !== viewVersion) return;
    const liveTab = document.getElementById('tab-live');
    liveTab.innerHTML = '';
    if (liveItems && liveItems.length > 0) {
      liveItems.forEach(item => {
        const row = document.createElement('div');
        row.className = 'utterance-row';
        row.innerHTML = `
          <div class="utterance-time">[${item.timestamp}]</div>
          <span class="speaker-badge">Live Ear</span>
          <div class="utterance-text">${escapeHtml(item.text)}</div>
        `;
        liveTab.appendChild(row);
      });
    }

    document.getElementById('nav-tabs').style.display = 'flex';
    document.getElementById('ticker-text').innerText = `Viewing session: ${sessionId}`;
    document.getElementById('footer-left').innerText = `Archive: ${sessionId}`;
  } catch (e) {
    console.error("Load results error", e);
  }
}

function formatMarkdownToHtml(md) {
  return md
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/gim, '<em>$1</em>')
    .replace(/^- (.*$)/gim, '<li>$1</li>')
    .replace(/\n/gim, '<br/>');
}

function switchTab(tabId) {
  activeTab = tabId;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

  const btnIdx = tabId === 'refined' ? 0 : (tabId === 'live' ? 1 : 2);
  document.querySelectorAll('.tab-btn')[btnIdx].classList.add('active');
  document.getElementById(`tab-${tabId}`).classList.add('active');
}

async function toggleSession() {
  if (state === 'PROCESSING' || state === 'STOPPING') return;
  if (state === 'RECORDING') {
    if (confirm("Conclude this session and run the post-processing refinement pipeline?")) {
      await fetch('/api/finish_session', { method: 'POST' });
    }
  } else {
    const sessionInput = document.getElementById('session-input');
    const select = document.getElementById('mic-select');
    const sessName = sessionInput.value || '';
    const devId = select ? select.value : "-1";

    const response = await fetch('/api/start_session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ session_name: sessName, device: parseInt(devId) })
    });
    const result = await response.json();
    if (!result.success) {
      alert('The session could not start. Check the microphone and try again.');
      return;
    }
    newSessionMode = false;
    currentSession = '';
    clearSessionView();
  }
  updateStatus();
}

async function saveRecordingOnly() {
  if (state !== 'RECORDING') return;
  await fetch('/api/finish_session', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refine: false })
  });
  updateStatus();
}

async function openSessionFolder() {
  await fetch(`/api/open_folder?session=${currentSession}`, { method: 'POST' });
}

function copyActiveTab() {
  const targetId = activeTab === 'refined' ? 'refined-body' : (activeTab === 'live' ? 'tab-live' : 'diff-body');
  const text = document.getElementById(targetId).innerText;
  navigator.clipboard.writeText(text).then(() => {
    alert("Copied to clipboard!");
  });
}

function downloadChronicle() {
  window.open(`/api/download/chronicle?session=${currentSession}`, '_blank');
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

setInterval(updateStatus, 300);
updateStatus();
</script>
</body>
</html>
"""


class ScribeHTTPHandler(BaseHTTPRequestHandler):
    mgr: SessionManager = None

    def log_message(self, format, *args):
        return

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path in ["/", "/index.html"]:
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(HTML_PAGE.encode("utf-8"))
            return

        if path == "/api/status":
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()

            dev_list = self.mgr.get_clean_devices()
            now = time.time()
            heartbeat_age = round(now - self.mgr.last_progress_time, 1) if self.mgr.last_progress_time > 0 else 0
            is_stalled = (self.mgr.state == "PROCESSING" and heartbeat_age > 45.0)

            telemetry = dict(self.mgr.processing_telemetry)
            telemetry["heartbeat_age_sec"] = heartbeat_age
            telemetry["is_stalled"] = is_stalled

            data = {
                "state": self.mgr.state,
                "session_id": self.mgr.session_id,
                "elapsed_sec": self.mgr.elapsed_sec,
                "recording_error": self.mgr.recording_error,
                "capture_health": self.mgr.capture.snapshot() if self.mgr.capture else {},
                "mic_level": self.mgr.mic_level,
                "is_speaking": self.mgr.is_speaking,
                "live_partial": self.mgr.live_partial_text,
                "devices": dev_list,
                "selected_device": self.mgr.selected_device,
                "processing_step": self.mgr.processing_step,
                "processing_msg": self.mgr.processing_msg,
                "processing_error": self.mgr.processing_error,
                "processing_telemetry": telemetry,
                "processing_logs": self.mgr.processing_logs[-25:],
                "available_sessions": self.mgr.get_available_sessions(),
            }
            self.wfile.write(json.dumps(data).encode("utf-8"))
            return

        if path == "/api/live_transcript":
            since_id = int(query.get("since", [0])[0])
            with self.mgr._lock:
                items = [r for r in self.mgr.live_records if r["id"] > since_id]
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(items).encode("utf-8"))
            return

        if path == "/api/session_live":
            sess = query.get("session", [""])[0] or self.mgr.session_id
            sess_dir = os.path.join(SESSIONS_DIR, sess)
            live_path = os.path.join(sess_dir, "live_nemotron.jsonl")
            records = []
            if os.path.exists(live_path):
                with open(live_path, "r", encoding="utf-8") as f:
                    for line in f:
                        if line.strip():
                            try:
                                records.append(json.loads(line))
                            except Exception:
                                pass
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(records).encode("utf-8"))
            return

        if path == "/api/session_results":
            sess = query.get("session", [""])[0] or self.mgr.session_id
            sess_dir = os.path.join(SESSIONS_DIR, sess)

            chronicle_text = ""
            final_path = os.path.join(sess_dir, "final_session_chronicle.md")
            post_txt = os.path.join(sess_dir, "post_parakeet.txt")
            if os.path.exists(final_path):
                with open(final_path, "r", encoding="utf-8") as f:
                    chronicle_text = f.read()
            elif os.path.exists(post_txt):
                with open(post_txt, "r", encoding="utf-8") as f:
                    chronicle_text = f.read()

            diff_summary = ""
            diff_path = os.path.join(sess_dir, "aligned_diff_summary.md")
            if os.path.exists(diff_path):
                with open(diff_path, "r", encoding="utf-8") as f:
                    diff_summary = f.read()

            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({
                "refined_chronicle": chronicle_text,
                "diff_summary": diff_summary,
            }).encode("utf-8"))
            return

        if path == "/api/download/chronicle":
            sess = query.get("session", [""])[0] or self.mgr.session_id
            final_path = os.path.join(SESSIONS_DIR, sess, "final_session_chronicle.md")
            content = ""
            if os.path.exists(final_path):
                with open(final_path, "r", encoding="utf-8") as f:
                    content = f.read()
            self.send_response(200)
            self.send_header("Content-Type", "text/markdown; charset=utf-8")
            self.send_header("Content-Disposition", f'attachment; filename="{sess}_chronicle.md"')
            self.end_headers()
            self.wfile.write(content.encode("utf-8"))
            return

        self.send_error(404, "Not Found")

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)
        length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(length) if length > 0 else b"{}"

        try:
            data = json.loads(body.decode("utf-8")) if body else {}
        except Exception:
            data = {}

        if path == "/api/select_device":
            dev_id = int(data.get("device", -1))
            self.mgr.start_monitor(dev_id)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True}).encode("utf-8"))
            return

        if path == "/api/refresh_devices":
            dev_list = self.mgr.get_clean_devices(force_reload=True)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"devices": dev_list}).encode("utf-8"))
            return

        if path == "/api/new_session":
            ok = self.mgr.new_session()
            self.send_response(200 if ok else 409)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": ok}).encode("utf-8"))
            return

        if path == "/api/start_session":
            s_name = data.get("session_name")
            dev_id = data.get("device")
            ok = self.mgr.start_session(s_name, dev_id)
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": ok}).encode("utf-8"))
            return

        if path == "/api/finish_session":
            ok = self.mgr.finish_session_and_process(refine=data.get("refine", True))
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": ok}).encode("utf-8"))
            return

        if path == "/api/cancel_processing":
            ok = self.mgr.cancel_processing()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": ok}).encode("utf-8"))
            return

        if path == "/api/open_folder":
            sess = query.get("session", [""])[0] or self.mgr.session_id
            sess_dir = os.path.join(SESSIONS_DIR, sess)
            try:
                os.startfile(sess_dir if os.path.exists(sess_dir) else SESSIONS_DIR)
            except Exception:
                pass
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps({"success": True}).encode("utf-8"))
            return

        self.send_error(404, "Not Found")


def run_app():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=5005)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()

    mgr = SessionManager()
    ScribeHTTPHandler.mgr = mgr

    server = ThreadingHTTPServer(("127.0.0.1", args.port), ScribeHTTPHandler)
    url = f"http://127.0.0.1:{args.port}"
    print("=" * 65)
    print("TTRPG GRAND SCRIBE APP ACTIVE")
    print(f"Server running at: {url}")
    print(f"Sessions folder  : {SESSIONS_DIR}")
    print("=" * 65)

    if not args.no_browser:
        def open_ui():
            time.sleep(1.0)
            edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
            if not os.path.exists(edge_path):
                edge_path = r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"

            if os.path.exists(edge_path):
                subprocess.Popen([edge_path, f"--app={url}", "--window-size=1200,850"])
            else:
                webbrowser.open(url)

        threading.Thread(target=open_ui, daemon=True).start()

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n[Exiting] Stopping server...")
    finally:
        mgr.shutdown()
        server.server_close()


if __name__ == "__main__":
    run_app()
