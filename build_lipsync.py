#!/usr/bin/env python3
"""
Precompute 20fps (50ms window) lip-sync intensity strings ("0".."3")
for every MP3 clip across all EP* episode folders using ffmpeg, writing offline
`lipsync_data.js` files (`window.LIPSYNC_DATA = {...};`).
"""

import json
import subprocess
from pathlib import Path
import numpy as np

BASE_DIR = Path("/Users/james.kai/Downloads/Antigravity教學")
FFMPEG = "/opt/homebrew/bin/ffmpeg"
SAMPLE_RATE = 8000
WIN_SAMPLES = 400  # 50ms -> 20 fps


def analyze_mp3(mp3_path: Path) -> str:
    cmd = [
        FFMPEG,
        "-v",
        "error",
        "-i",
        str(mp3_path),
        "-ac",
        "1",
        "-ar",
        str(SAMPLE_RATE),
        "-f",
        "s16le",
        "-",
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    pcm = np.frombuffer(res.stdout, dtype=np.int16).astype(np.float32)
    if pcm.size == 0:
        return "0"

    n_win = max(1, (len(pcm) + WIN_SAMPLES - 1) // WIN_SAMPLES)
    pad_len = n_win * WIN_SAMPLES - len(pcm)
    if pad_len > 0:
        pcm = np.pad(pcm, (0, pad_len), mode="constant")
    frames = pcm.reshape(n_win, WIN_SAMPLES)
    rms = np.sqrt(np.mean(frames * frames, axis=1))

    active = rms[rms > 180.0]
    ref = float(np.percentile(active, 90)) if active.size >= 3 else max(float(rms.max()), 1000.0)
    ref = max(ref, 900.0)

    smoothed = np.zeros_like(rms)
    prev = 0.0
    for i, val in enumerate(rms):
        alpha = 0.65 if val > prev else 0.48
        prev = alpha * val + (1.0 - alpha) * prev
        smoothed[i] = prev

    out = []
    silence_floor = max(210.0, ref * 0.09)
    for val in smoothed:
        if val < silence_floor:
            out.append("0")
        else:
            ratio = val / ref
            if ratio < 0.36:
                out.append("1")
            elif ratio < 0.72:
                out.append("2")
            else:
                out.append("3")
    return "".join(out)


def main():
    total = 0
    for ep_dir in sorted(BASE_DIR.glob("*/EP*")):
        audio_root = ep_dir / "audio"
        if not audio_root.exists():
            continue
        data = {}
        mp3s = sorted(audio_root.glob("*/*.mp3"))
        for mp3 in mp3s:
            key = f"{mp3.parent.name}/{mp3.stem}"
            data[key] = analyze_mp3(mp3)
            total += 1
        out_js = ep_dir / "lipsync_data.js"
        out_js.write_text(
            "window.LIPSYNC_DATA = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n",
            encoding="utf-8",
        )
        print(f"Wrote {len(data)} clips -> {out_js.parent.name}/lipsync_data.js")
    print(f"Total clips processed: {total}")


if __name__ == "__main__":
    main()
