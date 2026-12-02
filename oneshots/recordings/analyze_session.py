#!/usr/bin/env python3
"""Measure where a recorded session lost time.

Transcripts produced by the live ear are a stream of `[HH:MM:SS]` stamps with a
line or two of text under each. They do not attribute speakers, so this does not
try to guess who is talking. What they do record honestly is *silence*: a table
that is moving produces a stamp every few seconds, and a table waiting on one
person produces a hole. The holes are the drag, and they can be counted.

Usage:
    py analyze_session.py <transcript.txt> [--top N] [--min SECONDS] [--md out.md]
"""
import argparse
import re
import sys

STAMP = re.compile(r"^\[(\d{2}):(\d{2}):(\d{2})\]")


def parse(path):
    """Return [(seconds, text)] with same-second stamps merged."""
    merged = []
    for raw in open(path, encoding="utf-8", errors="replace"):
        m = STAMP.match(raw)
        if m:
            h, mi, s = (int(g) for g in m.groups())
            merged.append([h * 3600 + mi * 60 + s, ""])
            continue
        text = raw.strip()
        if not text or not merged:
            continue
        merged[-1][1] = (merged[-1][1] + " " + text).strip()
    return merged


def hhmmss(t):
    return f"{t // 3600:02d}:{t % 3600 // 60:02d}:{t % 60:02d}"


def span(seconds):
    return f"{seconds // 60}m{seconds % 60:02d}s"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("transcript")
    ap.add_argument("--top", type=int, default=15, help="how many gaps to show")
    ap.add_argument("--min", type=int, default=20, help="shortest gap counted as a stall")
    ap.add_argument("--md", help="also write a markdown report here")
    args = ap.parse_args()

    beats = parse(args.transcript)
    if len(beats) < 2:
        sys.exit("no timestamped lines found")

    total = beats[-1][0] - beats[0][0]
    gaps = []
    for i in range(1, len(beats)):
        delta = beats[i][0] - beats[i - 1][0]
        if delta >= args.min:
            gaps.append((delta, i))
    stalled = sum(d for d, _ in gaps)

    out = []
    out.append(f"# Stall report — {args.transcript.split('/')[-1]}")
    out.append("")
    out.append(f"Span {hhmmss(beats[0][0])}–{hhmmss(beats[-1][0])} ({span(total)}), "
               f"{len(beats)} stamps.")
    out.append(f"**{span(stalled)} — {stalled * 100 // max(1, total)}% of the session — "
               f"sat inside {len(gaps)} silences of {args.min}s or more.**")
    out.append("")
    for threshold in (30, 45, 60, 90, 120):
        bucket = [d for d, _ in gaps if d >= threshold]
        if bucket:
            out.append(f"- {len(bucket)} over {threshold}s, {span(sum(bucket))}, "
                       f"worst {bucket and max(bucket)}s")
    out.append("")
    out.append(f"## The {args.top} longest silences")
    for delta, i in sorted(gaps, reverse=True)[: args.top]:
        before = " ".join(x for _, x in beats[max(0, i - 3):i] if x)[-300:]
        after = " ".join(x for _, x in beats[i:i + 2] if x)[:200]
        out.append("")
        out.append(f"### {hhmmss(beats[i - 1][0])} — {delta}s")
        out.append(f"…{before}")
        out.append(f"> {after}")

    text = "\n".join(out)
    print(text)
    if args.md:
        with open(args.md, "w", encoding="utf-8") as fh:
            fh.write(text + "\n")


if __name__ == "__main__":
    main()
