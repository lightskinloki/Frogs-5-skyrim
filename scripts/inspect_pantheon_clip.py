"""Download the user-requested clip and extract timestamped review frames.

Dependencies are isolated in scratch/pantheon-media-deps. Media is reference
material only; this script never edits campaign canon or browser profiles.
"""
import argparse
import pathlib
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scratch" / "pantheon-media-deps"))
sys.path.insert(0, str(ROOT / "scratch" / "pantheon-media-deps" / "yt-dlp.pyz"))
OUT = ROOT / "scratch" / "pantheon-clip-review"


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--frames-only", action="store_true")
    parser.add_argument("--client", default="auto")
    parser.add_argument("--direct", action="store_true", help="Use only with an approved unrestricted-network invocation")
    args = parser.parse_args()
    OUT.mkdir(parents=True, exist_ok=True)
    import imageio_ffmpeg
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    if not args.frames_only:
        import yt_dlp
        with yt_dlp.YoutubeDL({
            "format": "bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480]/best",
            "outtmpl": str(OUT / "chanda-upload.%(ext)s"),
            "merge_output_format": "mp4",
            "ffmpeg_location": ffmpeg,
            "js_runtimes": {"node": {"path": "C:/Users/fbrown/AppData/Local/node/node-v24.19.0-win-x64/node.exe"}},
            **({"extractor_args": {"youtube": {"player_client": [args.client]}}} if args.client != "auto" else {}),
            "socket_timeout": 20,
            **({"proxy": ""} if args.direct else {}),
            "retries": 2,
            "fragment_retries": 2,
            "noplaylist": True,
            "writeinfojson": True,
            "writesubtitles": True,
            "writeautomaticsub": True,
            "subtitleslangs": ["en"],
            "ignoreerrors": False,
        }) as downloader:
            downloader.download(["https://www.youtube.com/watch?v=YE49pA_eDX0"])
    media = OUT / "chanda-upload.mp4"
    if not media.exists():
        raise RuntimeError("No completed MP4 to inspect")
    frames = OUT / "frames"
    frames.mkdir(exist_ok=True)
    subprocess.run([ffmpeg, "-hide_banner", "-loglevel", "error", "-i", str(media),
                    "-vf", "fps=1/5,scale=640:-2", "-y", str(frames / "frame-%03d.jpg")], check=True)
    subprocess.run([ffmpeg, "-hide_banner", "-loglevel", "error", "-i", str(media),
                    "-vn", "-ac", "1", "-ar", "16000", "-y", str(OUT / "audio.wav")], check=True)
    print(f"VIDEO: {media}")
    print(f"FRAMES: {frames}")
    print(f"AUDIO: {OUT / 'audio.wav'}")


if __name__ == "__main__":
    main()
