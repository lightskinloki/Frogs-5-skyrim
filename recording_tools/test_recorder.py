"""Regression tests using synthetic audio; never opens a real microphone."""

import importlib.util
import json
from pathlib import Path
import sys
import shutil
import threading
import textwrap
import time
import unittest
from unittest.mock import patch
import wave
import uuid

import numpy as np

ROOT = Path(__file__).resolve().parent / "table_ear"
TEST_TMP = Path(__file__).resolve().parent / ".test_tmp"
TEST_TMP.mkdir(exist_ok=True)


class WorkspaceTemporaryDirectory:
    # Python 3.13's mode-0700 mkdtemp ACL excludes the Windows sandbox identity.
    # Inherit the workspace ACL instead; delete only this validated test directory.
    def __init__(self, **kwargs):
        self.path = TEST_TMP / ("case-" + uuid.uuid4().hex)
        self.path.mkdir(mode=0o777)
        self.name = str(self.path)

    def cleanup(self):
        if self.path.resolve().parent != TEST_TMP.resolve() or not self.path.name.startswith("case-"):
            raise RuntimeError("Unsafe test cleanup target")
        shutil.rmtree(self.path)

    def __enter__(self):
        return self.name

    def __exit__(self, *args):
        self.cleanup()
sys.path.insert(0, str(ROOT))
from reliable_capture import ReliableCapture


class CaptureTests(unittest.TestCase):
    def setUp(self):
        self.temporary = WorkspaceTemporaryDirectory()
        self.directory = Path(self.temporary.name)

    def tearDown(self):
        self.assertEqual(Path(self.temporary.name).resolve().parent, TEST_TMP.resolve())
        self.temporary.cleanup()

    def frames(self):
        with wave.open(str(self.directory / "raw_audio.wav")) as audio:
            return audio.getnframes()

    def test_all_frames_saved_with_transcription_completely_blocked(self):
        decoding = threading.Event()
        release = threading.Event()

        def blocked_decoder(audio):
            decoding.set()
            release.wait(10)
            return "delayed preview"

        capture = ReliableCapture(self.directory, decoder=blocked_decoder, live_queue_blocks=500)
        try:
            for _ in range(240):
                capture.submit(np.full(800, 0.5, dtype=np.float32))
            self.assertTrue(decoding.wait(3))
            for _ in range(6047):
                capture.submit(np.full(800, 0.25, dtype=np.float32))
            report = capture.stop(live_timeout=0.02)
            self.assertEqual(report["submitted_frames"], 6287 * 800)
            self.assertEqual(report["written_frames"], report["submitted_frames"])
            self.assertEqual(self.frames(), report["submitted_frames"])
            self.assertGreater(report["live_dropped_frames"], 0)
            self.assertEqual(report["pending_seconds"], 0)
        finally:
            release.set()
            capture._live_done.wait(3)

    def test_final_speech_without_a_silence_is_flushed(self):
        records = []
        capture = ReliableCapture(self.directory, decoder=lambda audio: "ending", on_record=records.append)
        for _ in range(6):
            capture.submit(np.full(800, 0.5, dtype=np.float32))
        capture.stop()
        self.assertEqual(self.frames(), 4800)
        self.assertEqual(len(records), 1)
        self.assertEqual(records[0]["start_sec"], 0)
        self.assertEqual(records[0]["end_sec"], 0.3)

    def test_uninterrupted_speech_is_bounded_and_timestamps_use_samples(self):
        lengths, records = [], []
        def decoder(audio):
            lengths.append(len(audio))
            return "speech"
        capture = ReliableCapture(self.directory, decoder=decoder, on_record=records.append)
        for _ in range(500):
            capture.submit(np.full(800, 0.5, dtype=np.float32))
        capture.stop()
        self.assertEqual(lengths, [192000, 192000, 16000])
        self.assertEqual([(r["start_sec"], r["end_sec"]) for r in records], [(0, 12), (12, 24), (24, 25)])
        self.assertEqual(self.frames(), 400000)

    def test_decoder_crash_cannot_stop_recording(self):
        def crash(audio):
            raise RuntimeError("simulated ASR failure")
        capture = ReliableCapture(self.directory, decoder=crash)
        for _ in range(40):
            capture.submit(np.full(800, 0.5, dtype=np.float32))
        report = capture.stop()
        self.assertEqual(self.frames(), 32000)
        self.assertIn("simulated ASR failure", " ".join(report["live_errors"]))
        self.assertEqual(report["recording_error"], "")

    def test_disk_failure_is_reported_and_never_marked_complete(self):
        class BrokenFile:
            def __init__(self, *args, **kwargs):
                pass
            def write(self, chunk):
                raise OSError("disk full")
            def close(self):
                pass
        capture = ReliableCapture(self.directory, file_factory=BrokenFile)
        capture.submit(np.zeros(800, dtype=np.float32))
        with self.assertRaisesRegex(RuntimeError, "disk full"):
            capture.stop()
        self.assertNotEqual(capture.submitted_frames, capture.written_frames)
        capture._live_done.wait(2)

    def test_stop_rejects_new_input_and_keeps_final_manifest(self):
        capture = ReliableCapture(self.directory)
        capture.submit(np.zeros(800, dtype=np.float32), status="input overflow")
        capture.stop()
        self.assertFalse(capture.submit(np.zeros(800, dtype=np.float32)))
        manifest = json.loads((self.directory / "recording_manifest.json").read_text())
        self.assertTrue(manifest["finalized"])
        self.assertEqual(manifest["submitted_frames"], manifest["written_frames"])
        self.assertEqual(manifest["input_warnings"], ["input overflow"])

    def test_periodic_flush_makes_running_audio_readable(self):
        capture = ReliableCapture(self.directory, flush_interval=0.01)
        try:
            for _ in range(4):
                capture.submit(np.full(800, 0.25, dtype=np.float32))
                time.sleep(0.02)
            self.assertGreater(self.frames(), 0)
        finally:
            capture.stop()


class ManagerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        spec = importlib.util.spec_from_file_location("scribe_under_test", ROOT / "live_transcriber_app.py")
        cls.app = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.app)

    def setUp(self):
        self.temporary = WorkspaceTemporaryDirectory()
        self.directory = Path(self.temporary.name)
        self.session_patch = patch.object(self.app, "SESSIONS_DIR", str(self.directory))
        self.load_patch = patch.object(self.app.SessionManager, "_load_live_model_async")
        self.monitor_patch = patch.object(self.app.SessionManager, "start_monitor")
        for fixture in (self.session_patch, self.load_patch, self.monitor_patch):
            fixture.start()
        self.manager = self.app.SessionManager()

    def tearDown(self):
        self.manager.shutdown()
        for fixture in (self.session_patch, self.load_patch, self.monitor_patch):
            fixture.stop()
        self.assertEqual(Path(self.temporary.name).resolve().parent, TEST_TMP.resolve())
        self.temporary.cleanup()

    def test_finish_saves_all_frames_before_post_processing_starts(self):
        class FakeStream:
            def __init__(self, **kwargs):
                self.callback = kwargs["callback"]
            def start(self):
                for _ in range(100):
                    self.callback(np.full((800, 1), 0.5, dtype=np.float32), 800, None, None)
            def stop(self):
                pass
            def close(self):
                pass
        observed = []
        def pipeline():
            path = Path(self.manager.session_dir) / "raw_audio.wav"
            with wave.open(str(path)) as audio:
                observed.append(audio.getnframes())
            self.manager.state = "COMPLETED"
        with patch.object(self.app.sd, "InputStream", FakeStream), patch.object(self.manager, "_run_post_pipeline_worker", pipeline):
            self.assertTrue(self.manager.start_session("fixture"))
            self.assertTrue(self.manager.finish_session_and_process())
            self.manager._finalize_thread.join(5)
        self.assertEqual(observed, [80000])
        self.assertEqual(self.manager.capture.snapshot()["pending_seconds"], 0)

    def test_pipeline_exception_is_an_error_not_completed(self):
        session = self.directory / "fixture"
        session.mkdir()
        self.manager.session_id = "fixture"
        self.manager.session_dir = str(session)
        with patch.object(self.manager, "_run_substage_with_telemetry", side_effect=RuntimeError("stage failed")):
            self.manager._run_post_pipeline_worker()
        self.assertEqual(self.manager.state, "ERROR")
        status = json.loads((session / "processing_status.json").read_text())
        self.assertEqual(status["state"], "ERROR")
        self.assertIn("stage failed", status["error"])

    def test_shutdown_flushes_capture_without_launching_pipeline(self):
        self.manager.session_id = "fixture"
        self.manager.session_dir = str(self.directory / "fixture")
        self.manager.capture = ReliableCapture(self.manager.session_dir)
        self.manager.capture.submit(np.full(800, 0.5, dtype=np.float32))
        self.manager.state = "RECORDING"
        with patch.object(self.manager, "_run_post_pipeline_worker") as pipeline:
            self.manager.shutdown()
            pipeline.assert_not_called()
        with wave.open(str(Path(self.manager.session_dir) / "raw_audio.wav")) as audio:
            self.assertEqual(audio.getnframes(), 800)


class PipelineTests(unittest.TestCase):
    def test_placeholder_auditor_does_not_claim_verified_canon(self):
        spec = importlib.util.spec_from_file_location("audit_test", ROOT / "pipeline" / "05_audit_verifier.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        with WorkspaceTemporaryDirectory() as directory:
            session = Path(directory) / "fixture"
            session.mkdir()
            data = {"turns": [{"speaker": "Unassigned", "parakeet_text": "synthetic test", "nemotron_text": "synthetic test"}]}
            (session / "aligned_diff.json").write_text(json.dumps(data))
            with patch.object(module, "SESSIONS_DIR", directory):
                module.audit_draft_chronicle("fixture")
            self.assertEqual(json.loads((session / "world_state_delta.json").read_text())["verification_status"], "REVIEW_REQUIRED")
            self.assertNotIn("100% Verified", (session / "final_session_chronicle.md").read_text())

    def test_alignment_missing_import_is_fixed(self):
        spec = importlib.util.spec_from_file_location("alignment_test", ROOT / "pipeline" / "03_diff_aligner.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        with WorkspaceTemporaryDirectory() as directory:
            session = Path(directory) / "fixture"
            session.mkdir()
            row = {"start_sec": 0, "end_sec": 1, "speaker": "Unassigned", "text": "synthetic test"}
            (session / "post_parakeet.jsonl").write_text(json.dumps(row) + "\n")
            with patch.object(module, "SESSIONS_DIR", directory):
                module.run_alignment("fixture")
            self.assertTrue((session / "aligned_diff.json").exists())

    def test_post_decode_covers_tail_even_when_live_log_exists(self):
        source = (ROOT / "pipeline" / "02_post_decode.py").read_text(encoding="utf-8")
        start = source.index("    # 3. Cover the ENTIRE")
        end = source.index("    total_segments =", start)
        scope = {"dur_sec": 11935.75}
        exec(textwrap.dedent(source[start:end]), scope)
        windows = scope["segments_to_process"]
        self.assertEqual(windows[0][0], 0)
        self.assertEqual(windows[-1][1], 11935.75)
        self.assertTrue(all(b[0] <= a[1] for a, b in zip(windows, windows[1:])))
        self.assertTrue(all(end - start <= 12 for start, end in windows))


if __name__ == "__main__":
    unittest.main(verbosity=2)
