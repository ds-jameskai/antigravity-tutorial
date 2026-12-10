"""從所有 EPXX 動畫預覽 HTML 自動抽出旁白字幕，以 edge-tts 產生 4 種可切換配音 MP3（已存在有效檔案則跳過）。"""
import asyncio
import json
import re
import subprocess
from pathlib import Path

import edge_tts

BASE = Path(__file__).resolve().parent

VOICES = {
    "hsiaoyu": {"voice": "zh-TW-HsiaoYuNeural", "pitch": "+6Hz", "rate": "+0%"},
    "hsiaochen": {"voice": "zh-TW-HsiaoChenNeural", "pitch": "+2Hz", "rate": "+0%"},
    "xiaoyi": {"voice": "zh-CN-XiaoyiNeural", "pitch": "+2Hz", "rate": "+0%"},
    "yunxi": {"voice": "zh-CN-YunxiNeural", "pitch": "+0Hz", "rate": "+0%"},
}


def find_targets() -> list[Path]:
    return sorted(BASE.glob("*/EP*/ep*_動畫預覽.html"))


def extract_beats(html_path: Path) -> list[list[str]]:
    html = html_path.read_text(encoding="utf-8")
    m = re.search(
        r"const SCENES = (\[.*?\]);\s*\n\s*(?:let curScene|window\.initEpisodePlayer)",
        html,
        re.S,
    )
    if not m:
        raise RuntimeError(f"找不到 SCENES：{html_path}")
    # Support scenes whose beat.fn references page variables by only keeping ms & text via Node
    js = f"""
      const window = {{}};
      function runS2Step1(){{}} function runS2Step2(){{}} function runS2Step3(){{}}
      function resetS3(){{}} function showS3Proj(){{}} function showS3Plus(){{}}
      function showS3ModelUsage(){{}} function showS3Perm(){{}} function showS3MicSend(){{}}
      function showS4Perm(){{}} function runS5Step1(){{}} function runS5Step2(){{}} function runS5Step3(){{}}
      function runS5Demo(){{}} function spot(){{}}
      const SCENES = {m.group(1)};
      console.log(JSON.stringify(SCENES.map(s => s.beats.map(b => b.text))));
    """
    out = subprocess.check_output(["node", "-e", js], text=True)
    return json.loads(out)


async def synth_one(sem: asyncio.Semaphore, text: str, cfg: dict, out_path: Path) -> bool:
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if out_path.exists() and out_path.stat().st_size > 100:
        return False
    async with sem:
        for attempt in range(5):
            try:
                t = text if attempt == 0 else re.sub(r"[「」『』《》【】]", "", text).replace("——", "，")
                comm = edge_tts.Communicate(text=t, voice=cfg["voice"], pitch=cfg["pitch"], rate=cfg["rate"])
                await comm.save(str(out_path))
                return True
            except Exception as e:
                if attempt == 4:
                    raise RuntimeError(f"失敗 {out_path.name} ({cfg['voice']}): {e}") from e
                await asyncio.sleep(0.8 * (attempt + 1))
    return False


async def main():
    sem = asyncio.Semaphore(5)
    tasks = []
    targets = find_targets()
    for html_path in targets:
        beats_by_scene = extract_beats(html_path)
        audio_dir = html_path.parent / "audio"
        print(f"{html_path.parent.name}: {len(beats_by_scene)} scenes, {sum(len(b) for b in beats_by_scene)} beats")
        for s_idx, beats in enumerate(beats_by_scene):
            for b_idx, text in enumerate(beats):
                for vid, cfg in VOICES.items():
                    out_file = audio_dir / vid / f"s{s_idx}_b{b_idx}.mp3"
                    tasks.append(synth_one(sem, text, cfg, out_file))
    results = await asyncio.gather(*tasks)
    created = sum(1 for r in results if r)
    print(f"Total tracked: {len(tasks)} MP3 files (newly generated: {created}).")


if __name__ == "__main__":
    asyncio.run(main())
