"""Make the gallery's media from the finals in the music-videos repo.

For each work: assets/posters/<id>.jpg (the YouTube thumbnail at 1280x720),
assets/loops/<id>.mp4 (a silent 8 s loop from the work's startAt, 854x480) and an accent
colour taken from the poster, written to js/media.js.

Run from the site root:
    ~/.venvs/pil/bin/python tools/build_media.py            # only what is missing
    ~/.venvs/pil/bin/python tools/build_media.py 0008 --force

Needs imageio-ffmpeg and Pillow.
"""
import colorsys
import glob
import json
import re
import subprocess
import sys
from pathlib import Path

import imageio_ffmpeg
from PIL import Image

SITE = Path(__file__).resolve().parent.parent
MV = SITE.parent / "music-videos"
FF = imageio_ffmpeg.get_ffmpeg_exe()
LOOP_SECONDS = 8

# id: (song folder, video file pattern, thumbnail pattern). The loop starts at the work's startAt in js/works.js.
SOURCES = {
    "0011": ("0011-en-i-hide", "*[[]Official Music Video[]].mov", "*[[]Thumbnail[]].jpg"),
    "0010": ("0010-en-uncalled", "*[[]Official Music Video[]].mov", "*[[]Thumbnail[]].jpg"),
    "0009": ("0009-en-little-marionette", "[[]AI MV[]]*.mp4", "[[]AI MV[]]*Thumbnail[]].jpg"),
    "0008": ("0008-en-rapier-rouge", "[[]AI MV[]]*.mov", "[[]AI MV[]]*Thumbnail[]].jpg"),
    "0007": ("0007-en-butterfly-dream", "[[]AI MV[]]*.mov", "[[]AI MV[]]*Thumbnail[]].jpg"),
    "0006": ("0006-en-steel-in-bloom", "[[]AI MV[]]*.mov", "[[]AI MV[]]*Thumbnail[]].jpg"),
    "0005": ("0005-en-out-of-my-way", "[[]AI MV[]]*.mp4", "[[]AI MV[]]*Thumbnail[]].jpg"),
    "0004": ("0004-en-not-alone", "[[]AI MV[]]*.mp4", "[[]AI MV[]]*Thumbnail[]].jpg"),
    "0003": ("0003-en-hamburger-hamburger", "[[]AI MV[]]*.mp4", "[[]AI MV[]]*Thumbnail[]].jpg"),
    "0002": ("0002-fr-je-marrete-pas", "[[]AI MV[]]*.mp4", "[[]AI MV[]]*Thumbnail[]].jpg"),
    "0001": ("0001-jp-doji-setsuzoku", "[[]AI MV[]]*.mp4", "[[]AI MV[]]*Thumbnail[]].jpg"),
}


def start_of(wid):
    text = (SITE / "js" / "works.js").read_text()
    m = re.search(r"id: '%s',.*?startAt: (\d+)" % re.escape(wid), text, re.S)
    if not m:
        sys.exit(f"{wid}: no startAt in js/works.js")
    return int(m.group(1))


def one(folder, pattern):
    hits = sorted(glob.glob(str(MV / folder / "exports" / "final" / pattern)))
    if len(hits) != 1:
        sys.exit(f"{folder}: expected one file for {pattern}, found {len(hits)}")
    return hits[0]


def accent(img):
    """The strongest hue in the poster, at a fixed lightness so every accent reads on black."""
    small = img.convert("RGB").resize((96, 54))
    bins = [[0.0, 0.0, 0.0] for _ in range(24)]  # per hue bin: weight, weighted hue, weighted saturation
    raw = small.tobytes()
    for r, g, b in zip(raw[0::3], raw[1::3], raw[2::3]):
        h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
        w = s * s * v
        k = int(h * 24) % 24
        bins[k][0] += w
        bins[k][1] += h * w
        bins[k][2] += s * w
    best = max(bins, key=lambda x: x[0])
    if best[0] < 1e-6:
        return "#c9a45c"
    hue = best[1] / best[0]
    sat = min(0.85, max(0.5, best[2] / best[0]))
    r, g, b = colorsys.hls_to_rgb(hue, 0.62, sat)
    return "#%02x%02x%02x" % (round(r * 255), round(g * 255), round(b * 255))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    force = "--force" in sys.argv
    ids = args or list(SOURCES)
    media_js = SITE / "js" / "media.js"
    media = {}
    if media_js.exists():
        media = json.loads(media_js.read_text().split("=", 1)[1].rstrip().rstrip(";"))

    for wid in ids:
        folder, vpat, tpat = SOURCES[wid]
        at = start_of(wid)
        poster = SITE / "assets" / "posters" / f"{wid}.jpg"
        loop = SITE / "assets" / "loops" / f"{wid}.mp4"

        img = Image.open(one(folder, tpat))
        if force or not poster.exists():
            img.convert("RGB").resize((1280, 720), Image.LANCZOS).save(poster, quality=86, optimize=True)
            print("poster", poster.name)
        media[wid] = {"accent": accent(img)}

        if force or not loop.exists():
            subprocess.run(
                [FF, "-y", "-loglevel", "error", "-ss", str(at), "-t", str(LOOP_SECONDS), "-i", one(folder, vpat),
                 "-an", "-vf", "scale=854:480:flags=lanczos,fps=24", "-c:v", "libx264", "-preset", "slow",
                 "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(loop)],
                check=True,
            )
            print("loop  ", loop.name, f"{loop.stat().st_size / 1e6:.1f} MB")

    media_js.write_text(
        "/* Made by tools/build_media.py. Don't edit: set `accent` on the work in works.js instead. */\n"
        "window.MEDIA = " + json.dumps(media, indent=2) + ";\n"
    )
    print("wrote", media_js.relative_to(SITE))


if __name__ == "__main__":
    main()
