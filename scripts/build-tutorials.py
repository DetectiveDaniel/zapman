"""Rebuild the Settings tutorial clips with Pillow and a local FFmpeg executable."""

import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SIZE = (768, 432)
SLIDE_SECONDS = 6


def wrap(draw, text, font, width):
    lines, line = [], ""
    for word in text.split():
        candidate = f"{line} {word}".strip()
        if line and draw.textlength(candidate, font=font) > width:
            lines.append(line)
            line = word
        else:
            line = candidate
    return "\n".join([*lines, line])


def sans(size, bold=False):
    names = ("DejaVuSans-Bold.ttf", "arialbd.ttf") if bold else ("DejaVuSans.ttf", "arial.ttf")
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default(size)


def render_slide(game, title, instruction, art, step, total):
    img = Image.new("RGB", SIZE, "#0c1729")
    img.paste(art, (434, 0))
    draw = ImageDraw.Draw(img)
    chewy = ROOT / "assets/fonts/chewy/Chewy-Regular.ttf"
    name_font = ImageFont.truetype(chewy, 43)
    action_font = ImageFont.truetype(chewy, 32)
    body_font = sans(23)
    label_font = sans(15, bold=True)
    draw.rectangle((0, 0, 433, 431), fill="#14243b")
    draw.rectangle((430, 0, 434, 431), fill="#efb24e")
    draw.text((28, 24), "QUICK START", font=label_font, fill="#f8cd6c")
    draw.multiline_text((28, 55), wrap(draw, game, name_font, 374), font=name_font, fill="#fff5da", spacing=2)
    draw.line((29, 157, 402, 157), fill="#486078", width=1)
    draw.multiline_text((28, 175), wrap(draw, title, action_font, 372), font=action_font, fill="#9de3e0", spacing=2)
    draw.multiline_text((29, 233), wrap(draw, instruction, body_font, 374), font=body_font, fill="#edf2fc", spacing=7)
    for marker in range(total):
        left = 28 + marker * 41
        draw.rounded_rectangle((left, 398, left + 30, 404), radius=3, fill="#ffca58" if marker <= step else "#435a72")
    return img


def build(ffmpeg, folder, title, preview, steps):
    try:
        image = Image.open(ROOT / preview)
    except OSError:
        image = Image.open(ROOT / "assets/zapman-front-menu.webp")
    art = ImageOps.fit(image.convert("RGB"), (334, 432), Image.Resampling.LANCZOS)
    art = ImageEnhance.Brightness(art).enhance(.8)
    output = ROOT / "assets/tutorials" / f"{folder}.mp4"
    output.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="zapman-tutorial-") as tmp:
        scratch = Path(tmp)
        entries = []
        for i, (headline, instruction) in enumerate(steps):
            name = f"slide-{i}.png"
            render_slide(title, headline, instruction, art, i, len(steps)).save(scratch / name)
            entries.extend([f"file {name}", f"duration {SLIDE_SECONDS}"])
        entries.append(f"file {name}")
        (scratch / "slides.txt").write_text("\n".join(entries) + "\n", encoding="ascii")
        subprocess.run([
            ffmpeg, "-loglevel", "error", "-y", "-f", "concat", "-safe", "1", "-i", "slides.txt",
            "-t", str(SLIDE_SECONDS * len(steps)), "-vf", "fps=12,format=yuv420p,fade=in:d=0.25",
            "-c:v", "libx264", "-threads", "2", "-preset", "fast", "-crf", "23", "-movflags", "+faststart",
            str(output),
        ], cwd=scratch, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("ffmpeg", help="Path to an FFmpeg executable")
    parser.add_argument("games", nargs="*", help="Optional list of game folder names")
    args = parser.parse_args()
    picker = (ROOT / "picker.js").read_text(encoding="utf-8")
    lessons = (ROOT / "tutorials.js").read_text(encoding="utf-8")
    lessons = json.loads(lessons.split("=", 1)[1].strip().removesuffix(";"))
    games = {folder: (title, preview) for folder, title, preview in re.findall(
        r'folder: "([^"]+)",\s+title: "([^"]+)".*?preview: "([^"]+)"', picker, re.S
    )}
    if set(games) != set(lessons):
        parser.error("Tutorial folders must match the games in the picker.")
    ffmpeg_path = Path(args.ffmpeg)
    ffmpeg = str(ffmpeg_path.resolve()) if ffmpeg_path.is_file() else args.ffmpeg
    for folder in args.games or games:
        build(ffmpeg, folder, *games[folder], lessons[folder])
        print(f"Built {folder}", flush=True)


if __name__ == "__main__":
    main()
