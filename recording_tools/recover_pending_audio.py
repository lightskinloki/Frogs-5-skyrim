"""Read-only recovery of a stopped CPython 3.13 Scribe audio queue on Windows.

This never injects code, writes process memory, stops threads, or restarts Scribe.
Only the named SessionManager's queued float32 microphone blocks are exported.
Run with the same Python 3.13 installation as Scribe. Inspect is the default;
--export-dir creates NEW recovery files and leaves the original WAV untouched.
"""

from __future__ import annotations

import argparse
import ctypes
import hashlib
import json
import os
from pathlib import Path
import struct
import sys
import wave

import numpy as np
import psutil
import soundfile as sf


class MemoryReader:
    def __init__(self, pid):
        self.kernel = ctypes.WinDLL("kernel32", use_last_error=True)
        self.kernel.OpenProcess.argtypes = [ctypes.c_ulong, ctypes.c_int, ctypes.c_ulong]
        self.kernel.OpenProcess.restype = ctypes.c_void_p
        self.kernel.ReadProcessMemory.argtypes = [
            ctypes.c_void_p, ctypes.c_void_p, ctypes.c_void_p,
            ctypes.c_size_t, ctypes.POINTER(ctypes.c_size_t),
        ]
        self.kernel.ReadProcessMemory.restype = ctypes.c_int
        self.kernel.CloseHandle.argtypes = [ctypes.c_void_p]
        self.handle = self.kernel.OpenProcess(0x410, False, pid)
        if not self.handle:
            raise ctypes.WinError(ctypes.get_last_error())

    def read(self, address, size):
        if not address or size < 0 or size > 16 * 1024 * 1024:
            raise ValueError("Invalid or oversized memory read")
        buffer = ctypes.create_string_buffer(size)
        actual = ctypes.c_size_t()
        if not self.kernel.ReadProcessMemory(
            self.handle, address, buffer, size, ctypes.byref(actual)
        ) or actual.value != size:
            raise ctypes.WinError(ctypes.get_last_error())
        return buffer.raw

    def pointer(self, address):
        return struct.unpack("<Q", self.read(address, 8))[0]

    def typename(self, address):
        type_address = self.pointer(address + 8)
        name_address = self.pointer(type_address + 24)
        return self.read(name_address, 128).split(b"\0", 1)[0].decode("ascii")

    def string(self, address):
        if self.typename(address) != "str":
            raise ValueError("Expected a Unicode string")
        header = self.read(address, 40)
        length = struct.unpack_from("<q", header, 16)[0]
        state = struct.unpack_from("<I", header, 32)[0]
        kind, compact, ascii_only = (state >> 2) & 7, (state >> 5) & 1, (state >> 6) & 1
        if not compact or length < 0 or length > 4096 or kind not in (1, 2, 4):
            raise ValueError("Unsupported Unicode layout")
        offset = 40 if ascii_only else 56
        data = self.read(address + offset, length * kind)
        return data.decode({1: "latin1", 2: "utf-16-le", 4: "utf-32-le"}[kind])

    def keys(self, keys_address, values_address=0):
        header = self.read(keys_address, 32)
        log_index_bytes, kind = header[9], header[10]
        count = struct.unpack_from("<q", header, 24)[0]
        if count < 0 or count > 20000 or log_index_bytes > 24 or kind > 2:
            raise ValueError("Invalid dictionary key table")
        entry_size = 24 if kind == 0 else 16
        entries = self.read(keys_address + 32 + (1 << log_index_bytes), count * entry_size)
        values = self.read(values_address + 8, count * 8) if values_address else None
        result = {}
        for index in range(count):
            offset = index * entry_size + (8 if kind == 0 else 0)
            key, value = struct.unpack_from("<QQ", entries, offset)
            if values is not None:
                value = struct.unpack_from("<Q", values, index * 8)[0]
            if key and value and self.typename(key) == "str":
                result[self.string(key)] = value
        return result

    def dictionary(self, address):
        if self.typename(address) != "dict":
            raise ValueError("Expected a dictionary")
        return self.keys(self.pointer(address + 32), self.pointer(address + 40))

    def attributes(self, address, cached_keys_offset):
        dictionary = self.pointer(address - 24)
        if dictionary:
            return self.dictionary(dictionary)
        type_address = self.pointer(address + 8)
        keys = self.pointer(type_address + cached_keys_offset)
        # CPython 3.13 inline PyDictValues starts immediately after PyObject.
        return self.keys(keys, address + 16)

    def deque_items(self, address):
        if self.typename(address) != "collections.deque":
            raise ValueError("Expected a deque")
        header = self.read(address, 80)
        count, left, right, left_index, right_index = struct.unpack_from("<qQQqq", header, 16)
        if count < 0 or count > 200000 or not 0 <= left_index < 64:
            raise ValueError("Invalid deque layout")
        items = []
        block, index = left, left_index
        while len(items) < count:
            data = self.read(block, 528)
            take = min(count - len(items), 64 - index)
            items.extend(struct.unpack_from(f"<{take}Q", data, 8 + index * 8))
            index += take
            if len(items) < count:
                block = struct.unpack_from("<Q", data, 520)[0]
                index = 0
        if count and (block != right or index - 1 != right_index):
            raise ValueError("Deque changed during inspection")
        return items


def local_offsets():
    """Derive interpreter/type offsets from this exact local CPython build."""
    api = ctypes.pythonapi
    api.PyInterpreterState_Head.restype = ctypes.c_void_p
    interpreter = api.PyInterpreterState_Head()
    runtime = ctypes.addressof(ctypes.c_char.in_dll(api, "_PyRuntime"))
    runtime_data = ctypes.string_at(runtime, 8192)
    interpreter_data = ctypes.string_at(interpreter, 16384)

    def offsets(data, address):
        needle = struct.pack("<Q", address)
        return [i for i in range(0, len(data) - 7, 8) if data[i:i + 8] == needle]

    class Probe:
        pass

    probe = Probe()
    probe.marker = 1
    probe_dict = probe.__dict__
    keys = ctypes.c_void_p.from_address(id(probe_dict) + 32).value
    proxy = Probe.__dict__
    type_dict = ctypes.c_void_p.from_address(id(proxy) + 16).value
    type_data = ctypes.string_at(id(Probe), 1024)
    type_dict_offsets = offsets(type_data, type_dict)
    cached_keys_offsets = offsets(type_data, keys)
    modules_offsets = offsets(interpreter_data, id(sys.modules))
    if not (len(type_dict_offsets) == len(cached_keys_offsets) == len(modules_offsets) == 1):
        raise RuntimeError("Cannot uniquely identify this CPython build's object layout")
    return {
        "runtime": runtime,
        "dll_base": ctypes.WinDLL("python313.dll")._handle,
        "interpreter_heads": offsets(runtime_data, interpreter),
        "modules": modules_offsets[0],
        "type_dict": type_dict_offsets[0],
        "cached_keys": cached_keys_offsets[0],
    }


def inspect_session(pid, expected_session):
    if sys.version_info[:2] != (3, 13) or struct.calcsize("P") != 8:
        raise RuntimeError("Recovery requires the Scribe's 64-bit CPython 3.13")
    process = psutil.Process(pid)
    mappings = [m for m in process.memory_maps(grouped=False) if m.path.lower().endswith("python313.dll")]
    if not mappings:
        raise RuntimeError("Target process does not load python313.dll")
    offsets = local_offsets()
    remote_base = min(int(m.addr.split("-")[0], 16) for m in mappings)
    runtime = remote_base + offsets["runtime"] - offsets["dll_base"]
    memory = MemoryReader(pid)
    try:
        handler = None
        for head in offsets["interpreter_heads"]:
            interpreter = memory.pointer(runtime + head)
            modules = memory.dictionary(memory.pointer(interpreter + offsets["modules"]))
            main_module = modules.get("__main__")
            if main_module:
                globals_ = memory.dictionary(memory.pointer(main_module + 16))
                handler = globals_.get("ScribeHTTPHandler")
                if handler:
                    break
        if handler is None:
            raise RuntimeError("The target is not the Scribe app")
        handler_dict = memory.dictionary(memory.pointer(handler + offsets["type_dict"]))
        manager = handler_dict["mgr"]
        if memory.typename(manager) != "SessionManager":
            raise RuntimeError("Unexpected session manager")
        attributes = memory.attributes(manager, offsets["cached_keys"])
        session = memory.string(attributes["session_id"])
        state = memory.string(attributes["state"])
        if session != expected_session or state not in ("COMPLETED", "STANDBY", "ERROR"):
            raise RuntimeError(f"Refusing recovery from session {session!r} in state {state!r}")
        queue_attributes = memory.attributes(attributes["audio_queue"], offsets["cached_keys"])
        deque = queue_attributes["queue"]
        items = memory.deque_items(deque)
        chunks = []
        for address in items:
            if memory.typename(address) != "numpy.ndarray":
                raise RuntimeError("Pending queue includes a non-audio object")
            header = memory.read(address, 64)
            data = struct.unpack_from("<Q", header, 16)[0]
            ndim = struct.unpack_from("<i", header, 24)[0]
            dimensions, strides = struct.unpack_from("<QQ", header, 32)
            count = struct.unpack("<q", memory.read(dimensions, 8))[0]
            stride = struct.unpack("<q", memory.read(strides, 8))[0]
            if ndim != 1 or count != 800 or stride != 4:
                raise RuntimeError("Unexpected microphone block shape or sample format")
            chunk = np.frombuffer(memory.read(data, count * 4), dtype="<f4").copy()
            if not np.isfinite(chunk).all() or np.max(np.abs(chunk), initial=0) > 1.01:
                raise RuntimeError("Invalid microphone samples")
            chunks.append(chunk)
        if items != memory.deque_items(deque):
            raise RuntimeError("Audio queue changed during snapshot")
        report = {
            "pid": pid, "session_id": session, "state": state,
            "session_dir": memory.string(attributes["session_dir"]),
            "queued_blocks": len(items), "pending_frames": len(items) * 800,
            "pending_seconds": len(items) * 0.05,
            "method": "ReadProcessMemory only; no injection or target-process modification",
        }
        audio = np.concatenate(chunks) if chunks else np.empty(0, dtype=np.float32)
        return report, audio
    finally:
        memory.kernel.CloseHandle(memory.handle)


def export_recovery(report, audio, destination):
    destination = Path(destination).resolve()
    destination.mkdir(parents=True, exist_ok=False)
    original = Path(report["session_dir"]) / "raw_audio.wav"
    tail = destination / "pending_audio.wav"
    combined = destination / "raw_audio_recovered.wav"
    original_hash = hashlib.file_digest(original.open("rb"), "sha256").hexdigest()
    sf.write(tail, audio, 16000, subtype="PCM_16")
    with wave.open(str(original), "rb") as source, wave.open(str(tail), "rb") as ending:
        if source.getparams()[:3] != ending.getparams()[:3]:
            raise RuntimeError("Recovered audio does not match the original format")
        report["original_frames"] = source.getnframes()
        with wave.open(str(combined), "wb") as output:
            output.setparams(source.getparams())
            for recording in (source, ending):
                while data := recording.readframes(16000 * 30):
                    output.writeframesraw(data)
    with original.open("rb") as preserved:
        if hashlib.file_digest(preserved, "sha256").hexdigest() != original_hash:
            raise RuntimeError("Original file changed during recovery")
    report.update({
        "original_sha256": original_hash,
        "original_seconds": report["original_frames"] / 16000,
        "recovered_seconds": (report["original_frames"] + len(audio)) / 16000,
        "pending_audio": str(tail), "combined_audio": str(combined),
        "original_unchanged": True,
    })
    (destination / "recovery_manifest.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    return report


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pid", type=int, required=True)
    parser.add_argument("--session", required=True)
    parser.add_argument("--export-dir")
    options = parser.parse_args()
    report, audio = inspect_session(options.pid, options.session)
    if options.export_dir:
        report = export_recovery(report, audio, options.export_dir)
    print(json.dumps(report, indent=2), flush=True)
