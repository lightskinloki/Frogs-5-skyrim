"""Create an unedited ASR transcript of recovered audio, without overwriting saves.

Speakers are deliberately left unassigned. No LLM, canon reconstruction, or
story inference is performed. The supplied time offset is the position of
this audio in the combined original recording.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import time

import sherpa_onnx
import soundfile as sf


def decode(audio_path, output_prefix, offset=0.0, start_seconds=0.0):
    if start_seconds < 0:
        raise ValueError("Start time must be nonnegative")
    model = Path(r"C:\Users\fbrown\Projects\table-ear\models\sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8")
    json_path = Path(str(output_prefix) + ".jsonl")
    text_path = Path(str(output_prefix) + ".txt")
    if json_path.exists() or text_path.exists():
        raise FileExistsError("Refusing to overwrite a previous transcript")
    recognizer = sherpa_onnx.OfflineRecognizer.from_transducer(
        encoder=str(model / "encoder.int8.onnx"), decoder=str(model / "decoder.int8.onnx"),
        joiner=str(model / "joiner.int8.onnx"), tokens=str(model / "tokens.txt"),
        num_threads=4, model_type="nemo_transducer",
    )
    started = time.monotonic()
    with sf.SoundFile(audio_path) as audio, json_path.open("x", encoding="utf-8") as records, text_path.open("x", encoding="utf-8") as transcript:
        if audio.samplerate != 16000 or audio.channels != 1:
            raise ValueError("Expected mono 16kHz audio")
        transcript.write("RECOVERED SESSION AUDIO -- RAW AUTOMATIC TRANSCRIPTION\n")
        transcript.write("Speaker identity and wording require review. This is not canon.\n\n")
        position = round(start_seconds * audio.samplerate)
        if position >= len(audio):
            raise ValueError("Start time is at or past the end of the recording")
        while position < len(audio):
            audio.seek(position)
            samples = audio.read(min(16000 * 15, len(audio) - position), dtype="float32")
            speech = recognizer.create_stream()
            speech.accept_waveform(16000, samples)
            recognizer.decode_stream(speech)
            record = {"start_sec": offset + position / 16000,
                      "end_sec": offset + (position + len(samples)) / 16000,
                      "speaker": "Unassigned", "text": speech.result.text.strip()}
            records.write(json.dumps(record) + "\n")
            transcript.write(f"[{record['start_sec']:.2f}-{record['end_sec']:.2f}] {record['text']}\n\n")
            records.flush()
            transcript.flush()
            print(f"Decoded {(position + len(samples)) / 16000:.2f}/{len(audio) / 16000:.2f}s", flush=True)
            position += len(samples)
    print(json.dumps({"jsonl": str(json_path), "text": str(text_path),
                      "elapsed_seconds": time.monotonic() - started}), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--audio", required=True)
    parser.add_argument("--output-prefix", required=True)
    parser.add_argument("--offset", type=float, default=0.0)
    parser.add_argument("--start-seconds", type=float, default=0.0,
                        help="Resume decoding at this source-audio position into new output files")
    args = parser.parse_args()
    decode(args.audio, args.output_prefix, args.offset, args.start_seconds)
