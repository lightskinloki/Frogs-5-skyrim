"""Pipeline Stage 2: Post-Session Acoustic Decoding (Parakeet TDT v3 + Nemotron-3 Diarization)

Optimized for long sessions (2+ hours):
- Instant audio loading via soundfile (< 1s vs PyAV minutes)
- Fast segment-guided acoustic decoding using live speech boundaries
- Chunked Nemotron-3 Diarization (Sortformer) to prevent monolithic quadratic attention hang on CPU
- Emits sessions/<session_id>/post_parakeet.jsonl and post_parakeet.txt
"""

from __future__ import annotations

import argparse
import datetime
import json
import os
import sys
import time

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(line_buffering=True, encoding="utf-8", errors="replace")
if hasattr(sys.stderr, "reconfigure"):
    sys.stderr.reconfigure(line_buffering=True, encoding="utf-8", errors="replace")

import numpy as np
import sherpa_onnx
import soundfile as sf
import torch
from transformers import AutoModelForAudioFrameClassification, AutoProcessor

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODELS_DIR = os.path.join(BASE_DIR, "models")
PARAKEET_DIR = os.path.join(MODELS_DIR, "sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8")
SESSIONS_DIR = os.path.join(BASE_DIR, "sessions")

SAMPLE_RATE = 16000
DIAR_MODEL_ID = "nvidia/Nemotron-3-Diarization"


def fmt_time(sec: float) -> str:
    h = int(sec // 3600)
    m = int(sec % 3600 // 60)
    s = int(sec % 60)
    return f"{h:02d}:{m:02d}:{s:02d}"


def run_post_decode(session_id: str, minutes: float | None = None, threads: int = 4):
    session_dir = os.path.join(SESSIONS_DIR, session_id)
    wav_path = os.path.join(session_dir, "raw_audio.wav")
    live_log_path = os.path.join(session_dir, "live_nemotron.jsonl")

    if not os.path.exists(wav_path):
        print(f"[Error] Raw session audio not found: {wav_path}")
        sys.exit(1)

    out_jsonl = os.path.join(session_dir, "post_parakeet.jsonl")
    out_txt = os.path.join(session_dir, "post_parakeet.txt")

    print("=" * 68)
    print("STAGE 2: POST-SESSION ACOUSTIC DECODE (PARAKEET + NEMOTRON DIARIZATION)")
    print(f"Session ID : {session_id}")
    print(f"Input Audio: {wav_path}")
    print("=" * 68)

    t0 = time.time()
    info = sf.info(wav_path)
    total_duration_sec = info.duration
    max_frames = int(minutes * 60 * SAMPLE_RATE) if minutes else -1

    print(f"[*] Reading audio ({total_duration_sec/60:.1f} minutes)...", flush=True)
    audio, sr = sf.read(wav_path, frames=max_frames, dtype="float32")
    if audio.ndim > 1:
        audio = audio[:, 0]
    dur_sec = len(audio) / SAMPLE_RATE
    print(f"[✓] Audio loaded into memory in {time.time()-t0:.2f}s ({dur_sec/60:.1f} minutes).", flush=True)

    # 1. Initialize Parakeet
    print("[*] Initializing Parakeet TDT v3 FastConformer on CPU...", flush=True)
    t_p_start = time.time()
    rec = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=os.path.join(PARAKEET_DIR, "encoder.int8.onnx"),
        decoder=os.path.join(PARAKEET_DIR, "decoder.int8.onnx"),
        joiner=os.path.join(PARAKEET_DIR, "joiner.int8.onnx"),
        tokens=os.path.join(PARAKEET_DIR, "tokens.txt"),
        num_threads=threads,
        model_type="nemo_transducer",
    )
    print(f"[✓] Parakeet ready in {time.time()-t_p_start:.1f}s.", flush=True)

    # 2. Initialize Nemotron-3 Diarization
    print("[*] Initializing Nemotron-3 Diarization (Sortformer)...", flush=True)
    t_d_start = time.time()
    diar_proc = AutoProcessor.from_pretrained(DIAR_MODEL_ID)
    diar_model = AutoModelForAudioFrameClassification.from_pretrained(DIAR_MODEL_ID)
    diar_model.eval()
    print(f"[✓] Nemotron Diarization ready in {time.time()-t_d_start:.1f}s.", flush=True)

    # 3. Gather speech turn windows
    segments_to_process = []
    if os.path.exists(live_log_path):
        print(f"[*] Reading live turn boundaries from {live_log_path}...", flush=True)
        with open(live_log_path, "r", encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    try:
                        item = json.loads(line)
                        s = float(item.get("start_sec", 0.0))
                        e = float(item.get("end_sec", s + 3.0))
                        if e > s and s < dur_sec:
                            segments_to_process.append((s, min(e, dur_sec)))
                    except Exception:
                        pass
        print(f"[✓] Found {len(segments_to_process)} speech turn windows from live session.", flush=True)

    # Fallback to 15-second chunking if live log is empty
    if not segments_to_process:
        print("[!] No live boundaries found; chunking audio into 15s windows...", flush=True)
        step = 12.0
        window = 15.0
        cur = 0.0
        while cur < dur_sec:
            segments_to_process.append((cur, min(cur + window, dur_sec)))
            cur += step

    total_segments = len(segments_to_process)
    print(f"\n[*] Processing {total_segments} speech turns with dual acoustic decoding & diarization...", flush=True)

    # Initial Progress Broadcast
    init_telemetry = {
        "stage": 1,
        "stage_name": "Parakeet TDT & 8-Speaker Diarization",
        "current": 0,
        "total": total_segments,
        "pct": 0,
        "eta_sec": int(total_segments * 1.5),
        "speed": "Initializing...",
        "speaker": "",
        "snippet": "Models loaded. Beginning turn decoding...",
        "elapsed_sec": 0,
    }
    print(f"PROGRESS: {json.dumps(init_telemetry)}", flush=True)

    results = []
    speaker_counts = {}
    t_proc_start = time.time()

    for idx, (start_sec, end_sec) in enumerate(segments_to_process):
        # Add 0.15s padding around segment for clean context
        pad_s = max(0, int((start_sec - 0.15) * SAMPLE_RATE))
        pad_e = min(len(audio), int((end_sec + 0.15) * SAMPLE_RATE))
        chunk = audio[pad_s:pad_e]

        if len(chunk) < int(0.25 * SAMPLE_RATE):
            continue

        # A. Transcribe with Parakeet
        s = rec.create_stream()
        s.accept_waveform(SAMPLE_RATE, chunk)
        rec.decode_stream(s)
        parakeet_text = s.result.text.strip()

        if not parakeet_text:
            continue

        # B. Diarize speaker for this segment
        spk_idx = 0
        try:
            inputs = diar_proc(chunk, sampling_rate=SAMPLE_RATE)
            with torch.inference_mode():
                logits = diar_model(**inputs).logits
            turns = diar_proc.extract_speaker_dict(logits, inputs.attention_mask)[0]
            if turns:
                durations = {}
                for t in turns:
                    spk = int(t["Speaker"])
                    dur = float(t["End"]) - float(t["Start"])
                    durations[spk] = durations.get(spk, 0.0) + dur
                if durations:
                    spk_idx = max(durations.items(), key=lambda x: x[1])[0]
        except Exception:
            pass

        spk_label = f"Speaker {spk_idx + 1}"
        speaker_counts[spk_label] = speaker_counts.get(spk_label, 0) + 1

        rec_item = {
            "start_sec": round(start_sec, 2),
            "end_sec": round(end_sec, 2),
            "speaker_idx": spk_idx,
            "speaker": spk_label,
            "text": parakeet_text,
        }
        results.append(rec_item)

        # Compute granular progress metrics
        done = idx + 1
        elapsed = time.time() - t_proc_start
        pct = int((done / total_segments) * 100)
        turns_per_sec = round(done / max(0.1, elapsed), 2)
        rem_turns = total_segments - done
        eta_sec = int(rem_turns / max(0.05, turns_per_sec))
        clean_snippet = (parakeet_text[:50] + "...") if len(parakeet_text) > 50 else parakeet_text

        telemetry = {
            "stage": 1,
            "stage_name": "Parakeet TDT & 8-Speaker Diarization",
            "current": done,
            "total": total_segments,
            "pct": pct,
            "eta_sec": eta_sec,
            "speed": f"{turns_per_sec} turns/s",
            "speaker": spk_label,
            "snippet": clean_snippet,
            "elapsed_sec": int(elapsed),
        }
        print(f"PROGRESS: {json.dumps(telemetry)}", flush=True)
        print(f"[{fmt_time(start_sec)}] [{spk_label}] Turn {done}/{total_segments} ({pct}%): \"{clean_snippet}\"", flush=True)

    # Write output files
    with open(out_jsonl, "w", encoding="utf-8") as f_jsonl, open(out_txt, "w", encoding="utf-8") as f_txt:
        for r in results:
            f_jsonl.write(json.dumps(r) + "\n")
            f_txt.write(f"[{fmt_time(r['start_sec'])}] {r['speaker']}: {r['text']}\n")

    total_time = time.time() - t0
    final_telemetry = {
        "stage": 1,
        "stage_name": "Parakeet TDT & 8-Speaker Diarization",
        "current": total_segments,
        "total": total_segments,
        "pct": 100,
        "eta_sec": 0,
        "speed": f"{turns_per_sec} turns/s" if total_segments else "Done",
        "speaker": "Complete",
        "snippet": f"Decoded {len(results)} turns across {len(speaker_counts)} speakers.",
        "elapsed_sec": int(total_time),
    }
    print(f"PROGRESS: {json.dumps(final_telemetry)}", flush=True)
    print("\n" + "=" * 68, flush=True)
    print(f"[✓] STAGE 2 COMPLETE in {total_time/60:.1f} minutes!", flush=True)
    print(f"    Total Processed Turns: {len(results)}", flush=True)
    print(f"    Speaker Breakdown    : {speaker_counts}", flush=True)
    print(f"    Output JSONL         : {out_jsonl}", flush=True)
    print(f"    Output TXT           : {out_txt}", flush=True)
    print("=" * 68, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Fast Post-Session Acoustic Decoder")
    parser.add_argument("--session", required=True, help="Session folder name")
    parser.add_argument("--minutes", type=float, help="Limit processing to first N minutes")
    parser.add_argument("--threads", type=int, default=4, help="CPU threads for ONNX")
    args = parser.parse_args()

    run_post_decode(args.session, args.minutes, args.threads)
