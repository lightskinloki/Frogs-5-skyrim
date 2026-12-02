"""Pipeline Stage 3: Acoustic Diff & Multi-Pass Alignment Engine

Responsibilities:
1. Ingests live streaming transcripts (live_nemotron.jsonl) and post-session transcripts (post_parakeet.jsonl)
2. Uses temporal windowing and Levenshtein token alignment to match utterances
3. Dissects each turn into:
   - Consensus Tokens (High confidence ground truth)
   - Acoustic Disagreements (Fantasy jargon, spells, proper nouns, laughter, cross-talk)
4. Emits structured sessions/<session_id>/aligned_diff.json ready for lore-grounded LLM synthesis
"""

from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import sys
import time

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SESSIONS_DIR = os.path.join(BASE_DIR, "sessions")


def clean_tokens(text: str) -> list[str]:
    # Lowercase, strip punctuation for fuzzy matching
    words = re.findall(r"\b[\w'-]+\b", text.lower())
    return words


def diff_utterances(text_a: str, text_b: str) -> tuple[float, list[dict]]:
    words_a = clean_tokens(text_a)
    words_b = clean_tokens(text_b)

    if not words_a and not words_b:
        return 1.0, []

    matcher = difflib.SequenceMatcher(None, words_a, words_b)
    ratio = matcher.ratio()

    diff_tokens = []
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for w in words_a[i1:i2]:
                diff_tokens.append({"type": "consensus", "word": w})
        elif tag == "replace":
            diff_tokens.append({
                "type": "disagreement",
                "nemotron": " ".join(words_a[i1:i2]),
                "parakeet": " ".join(words_b[j1:j2]),
            })
        elif tag == "delete":
            diff_tokens.append({
                "type": "disagreement",
                "nemotron": " ".join(words_a[i1:i2]),
                "parakeet": "",
            })
        elif tag == "insert":
            diff_tokens.append({
                "type": "disagreement",
                "nemotron": "",
                "parakeet": " ".join(words_b[j1:j2]),
            })

    return ratio, diff_tokens


def run_alignment(session_id: str, max_time_drift_sec: float = 3.0):
    session_dir = os.path.join(SESSIONS_DIR, session_id)
    nemo_path = os.path.join(session_dir, "live_nemotron.jsonl")
    para_path = os.path.join(session_dir, "post_parakeet.jsonl")

    if not os.path.exists(para_path):
        print(f"[Error] Post-session transcript missing: {para_path}")
        sys.exit(1)

    # Load post-session parakeet segments
    para_segs = []
    with open(para_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.strip():
                para_segs.append(json.loads(line))

    # Load live nemotron segments (if available, else fallback to para-only)
    nemo_segs = []
    if os.path.exists(nemo_path):
        with open(nemo_path, "r", encoding="utf-8") as f:
            for line in f:
                if line.strip():
                    nemo_segs.append(json.loads(line))
    else:
        print("[!] Note: live_nemotron.jsonl not found; using single-pass Parakeet baseline.")

    aligned_turns = []
    used_nemo_indices = set()
    total_para = len(para_segs)
    t_diff_start = time.time()
    print(f"[*] Aligning {total_para} turns between Nemotron and Parakeet...", flush=True)

    init_telemetry = {
        "stage": 2,
        "stage_name": "Matching Dual-ASR Acoustic Diff",
        "current": 0,
        "total": total_para,
        "pct": 0,
        "eta_sec": 5,
        "speed": "Aligning...",
        "speaker": "",
        "snippet": "Beginning acoustic diff and confidence scoring...",
        "elapsed_sec": 0,
    }
    print(f"PROGRESS: {json.dumps(init_telemetry)}", flush=True)

    for p_idx, p_seg in enumerate(para_segs):
        p_start = p_seg["start_sec"]
        p_end = p_seg["end_sec"]
        p_text = p_seg["text"]
        speaker = p_seg.get("speaker", "Speaker 1")

        # Find best overlapping Nemotron segment within time drift
        best_match = None
        best_overlap = 0.0
        best_n_idx = None

        for n_idx, n_seg in enumerate(nemo_segs):
            if n_idx in used_nemo_indices:
                continue
            n_start = n_seg["start_sec"]
            n_end = n_seg["end_sec"]

            overlap = min(p_end, n_end) - max(p_start, n_start)
            time_dist = abs(p_start - n_start)

            if overlap > 0 or time_dist <= max_time_drift_sec:
                score = overlap if overlap > 0 else (max_time_drift_sec - time_dist)
                if score > best_overlap:
                    best_overlap = score
                    best_match = n_seg
                    best_n_idx = n_idx

        if best_match and best_n_idx is not None:
            used_nemo_indices.add(best_n_idx)
            ratio, diff_tokens = diff_utterances(best_match["text"], p_text)
            nemo_text = best_match["text"]
        else:
            # No matching Nemotron segment found
            ratio = 1.0
            nemo_text = p_text
            diff_tokens = [{"type": "consensus", "word": w} for w in clean_tokens(p_text)]

        has_uncertainty = any(t["type"] == "disagreement" for t in diff_tokens)

        turn = {
            "id": p_idx + 1,
            "start_sec": p_start,
            "end_sec": p_end,
            "speaker": speaker,
            "confidence_ratio": round(ratio, 3),
            "has_acoustic_uncertainty": has_uncertainty,
            "parakeet_text": p_text,
            "nemotron_text": nemo_text,
            "tokens": diff_tokens,
        }
        aligned_turns.append(turn)

        if (p_idx + 1) % 15 == 0 or (p_idx + 1) == total_para:
            pct = int(((p_idx + 1) / max(1, total_para)) * 100)
            elapsed = time.time() - t_diff_start
            tag = "DISAGREEMENT" if has_uncertainty else "CONSENSUS"
            print(f"PROGRESS: {json.dumps({'stage': 2, 'stage_name': 'Matching Dual-ASR Acoustic Diff', 'current': p_idx + 1, 'total': total_para, 'pct': pct, 'eta_sec': 1, 'speed': 'Fast Diff', 'speaker': speaker, 'snippet': f'{tag}: [{speaker}] ({round(ratio*100)}% match)', 'elapsed_sec': int(elapsed)})}", flush=True)
            print(f"[Diff] Turn {p_idx+1}/{total_para} ({pct}%): [{speaker}] (Match: {round(ratio*100)}%)", flush=True)

    # Summary statistics
    total_turns = len(aligned_turns)
    uncertain_turns = sum(1 for t in aligned_turns if t["has_acoustic_uncertainty"])
    avg_confidence = (
        sum(t["confidence_ratio"] for t in aligned_turns) / total_turns if total_turns else 1.0
    )

    out_json = os.path.join(session_dir, "aligned_diff.json")
    out_md = os.path.join(session_dir, "aligned_diff_summary.md")

    payload = {
        "session_id": session_id,
        "total_turns": total_turns,
        "uncertain_turns": uncertain_turns,
        "average_confidence": round(avg_confidence, 3),
        "turns": aligned_turns,
    }

    final_telemetry = {
        "stage": 2,
        "stage_name": "Matching Dual-ASR Acoustic Diff",
        "current": total_para,
        "total": total_para,
        "pct": 100,
        "eta_sec": 0,
        "speed": "Complete",
        "speaker": "Consensus",
        "snippet": f"{total_turns - uncertain_turns}/{total_turns} consensus turns ({round(avg_confidence*100)}% avg)",
        "elapsed_sec": int(time.time() - t_diff_start),
    }
    print(f"PROGRESS: {json.dumps(final_telemetry)}", flush=True)

    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)

    with open(out_md, "w", encoding="utf-8") as f:
        f.write(f"# Acoustic Diff Summary: {session_id}\n\n")
        f.write(f"- **Total Turns:** {total_turns}\n")
        f.write(f"- **Consensus Turns:** {total_turns - uncertain_turns} ({((total_turns - uncertain_turns)/max(total_turns,1))*100:.1f}%)\n")
        f.write(f"- **Acoustic Disagreements (Uncertainty Points):** {uncertain_turns}\n")
        f.write(f"- **Average Consensus Ratio:** {avg_confidence*100:.1f}%\n\n")
        f.write("## Disagreement Highlights (Acoustic Variance for LLM Lore Disambiguation)\n\n")

        count = 0
        for t in aligned_turns:
            if t["has_acoustic_uncertainty"]:
                count += 1
                f.write(f"### Turn {t['id']} [{t['speaker']}] (Agreement: {t['confidence_ratio']*100:.0f}%)\n")
                f.write(f"- **Live Nemotron :** *\"{t['nemotron_text']}\"*\n")
                f.write(f"- **Post Parakeet:** *\"{t['parakeet_text']}\"*\n\n")
                if count >= 25:
                    f.write(f"... and {uncertain_turns - count} more turns.\n")
                    break

    print("=" * 68)
    print("STAGE 3: ACOUSTIC DIFF & ALIGNMENT COMPLETE")
    print(f"Total Turns    : {total_turns}")
    print(f"High-Consensus : {total_turns - uncertain_turns} ({((total_turns - uncertain_turns)/max(total_turns,1))*100:.1f}%)")
    print(f"Uncertainties  : {uncertain_turns} (Flagged for LLM Lore Resolution)")
    print(f"Output JSON    : {out_json}")
    print(f"Output Summary : {out_md}")
    print("=" * 68)
    print("\nNext step: Run Stage 4 (lore-grounded LLM synthesis):")
    print(f"  python pipeline/04_llm_synthesizer.py --session {session_id}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Acoustic Diff & Aligner")
    parser.add_argument("--session", required=True, help="Session folder name")
    parser.add_argument("--drift", type=float, default=3.0, help="Max time drift window in seconds")
    args = parser.parse_args()

    run_alignment(args.session, args.drift)
