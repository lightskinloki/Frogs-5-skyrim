"""Prepare a NEW app archive with recovered audio references and raw ASR text.

No existing session is modified, and no transcript is promoted to canon.
The combined WAV is copied separately by the validated deployment command.
"""

import argparse
import datetime
import json
from pathlib import Path


def build(source, recovery, destination):
    source, recovery, destination = map(Path, (source, recovery, destination))
    destination.mkdir(parents=True, exist_ok=False)
    manifest = json.loads((recovery / "recovery_manifest.json").read_text())
    live = [json.loads(line) for line in (source / "live_nemotron.jsonl").read_text().splitlines() if line.strip()]
    post = [json.loads(line) for line in (source / "post_parakeet.jsonl").read_text().splitlines() if line.strip()]
    ending = [json.loads(line) for line in (recovery / "recovered_ending_transcript.jsonl").read_text().splitlines() if line.strip()]
    for segment in ending:
        timestamp = str(datetime.timedelta(seconds=int(segment["end_sec"])))
        live.append(dict(segment, id=len(live) + 1, timestamp="audio " + timestamp,
                         source="recovered-memory-queue"))
        post.append(dict(segment, speaker_idx=-1, source="recovered-memory-queue"))
    for name, rows in (("live_nemotron.jsonl", live), ("post_parakeet.jsonl", post)):
        with (destination / name).open("x", encoding="utf-8") as output:
            for row in rows:
                output.write(json.dumps(row) + "\n")
    notice = ("RECOVERED SESSION -- UNREVIEWED AUTOMATIC TRANSCRIPT\n"
              "The original live/post transcripts are retained, followed by the recovered ending.\n"
              "Original live timestamps and speaker labels may be inaccurate.\n"
              "Recovered ending offsets are measured in the combined recording.\n"
              "This file is not a verified narrative or canon record.\n\n")
    with (destination / "post_parakeet.txt").open("x", encoding="utf-8") as output:
        output.write(notice)
        output.write((source / "post_parakeet.txt").read_text(encoding="utf-8"))
        output.write("\n\nRECOVERED ENDING:\n\n")
        output.write((recovery / "recovered_ending_transcript.txt").read_text(encoding="utf-8"))
    (destination / "recovery_manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(json.dumps({"session": destination.name, "live_records": len(live),
                      "post_records": len(post), "ending_records": len(ending),
                      "recovered_seconds": manifest["recovered_seconds"],
                      "source_audio": manifest["combined_audio"]}, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", required=True)
    parser.add_argument("--recovery", required=True)
    parser.add_argument("--destination", required=True)
    args = parser.parse_args()
    build(args.source, args.recovery, args.destination)
