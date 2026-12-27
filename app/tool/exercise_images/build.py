"""Builds the catalog exercise pictures in app/assets/images/exercises.

    pip install pillow numpy
    python3 app/tool/exercise_images/build.py

Each picture alternates the start and the end position of the exercise.
"""

import io
import json
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parents[1] / "assets/images/exercises"
GITHUB = "https://raw.githubusercontent.com"
# Start frame, then end frame.
URLS = {
    "everkinetic": [
        GITHUB + "/everkinetic/data/main/dist/png/{id}-relaxation.png",
        GITHUB + "/everkinetic/data/main/dist/png/{id}-tension.png",
    ],
    "workout-guide": [
        GITHUB + "/bryllim/workout-guide/main/packages/workout-guide/assets/{id}/frame-3.png",
        GITHUB + "/bryllim/workout-guide/main/packages/workout-guide/assets/{id}/frame-1.png",
    ],
}
CANVAS = (720, 480)
# The app crops pictures to squares and wide headers: keep the figure inside both.
FIGURE = (450, 360)
FRAME_MS = 800


def load_ink(url: str) -> np.ndarray:
    """Line art as 0..1 ink, whatever the source colors (black/white or white/transparent)."""
    with urllib.request.urlopen(url) as response:
        image = Image.open(io.BytesIO(response.read()))
    if "A" in image.getbands() or "transparency" in image.info:
        return np.asarray(image.convert("RGBA").getchannel("A"), dtype=np.float32) / 255
    return 1 - np.asarray(image.convert("L"), dtype=np.float32) / 255


def align(a: np.ndarray, b: np.ndarray) -> tuple[int, int]:
    """Shift of b that best overlaps a, so that only the moving parts move."""
    # Quarter size and blurred by the downscale: the same limb is never redrawn exactly.
    small = [
        np.asarray(Image.fromarray(np.uint8(x * 255)).reduce(4), dtype=np.float32)
        for x in (a, b)
    ]
    shape = [small[0].shape[i] + small[1].shape[i] for i in (0, 1)]
    corr = np.fft.irfft2(
        np.fft.rfft2(small[0], shape) * np.conj(np.fft.rfft2(small[1], shape)), shape
    )
    peak = np.unravel_index(corr.argmax(), corr.shape)
    dy, dx = (int(p if p < small[0].shape[i] else p - shape[i]) for i, p in enumerate(peak))
    return dy * 4, dx * 4


def compose(start: np.ndarray, end: np.ndarray) -> list[Image.Image]:
    dy, dx = align(start, end)
    top, left = min(0, dy), min(0, dx)
    height = max(start.shape[0], end.shape[0] + dy) - top
    width = max(start.shape[1], end.shape[1] + dx) - left
    layers = []
    for ink, y, x in ((start, 0, 0), (end, dy, dx)):
        layer = np.zeros((height, width), dtype=np.float32)
        layer[y - top : y - top + ink.shape[0], x - left : x - left + ink.shape[1]] = ink
        layers.append(layer)

    drawn = np.argwhere(np.maximum(*layers) > 0.2)
    (y0, x0), (y1, x1) = drawn.min(axis=0), drawn.max(axis=0) + 1
    scale = min(FIGURE[0] / (x1 - x0), FIGURE[1] / (y1 - y0))
    size = (round((x1 - x0) * scale), round((y1 - y0) * scale))

    frames = []
    for layer in layers:
        figure = Image.fromarray(np.uint8(255 - layer[y0:y1, x0:x1] * 255))
        frame = Image.new("L", CANVAS, 255)
        frame.paste(
            figure.resize(size, Image.Resampling.LANCZOS),
            ((CANVAS[0] - size[0]) // 2, (CANVAS[1] - size[1]) // 2),
        )
        frames.append(frame.convert("RGB"))
    return frames


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, source in json.loads((HERE / "sources.json").read_text()).items():
        origin, exercise_id = source.split(":")
        start, end = (load_ink(url.format(id=exercise_id)) for url in URLS[origin])
        first, second = compose(start, end)
        path = OUT / f"{slug}.webp"
        first.save(
            path,
            save_all=True,
            append_images=[second],
            duration=FRAME_MS,
            loop=0,
            quality=80,
            method=6,
        )
        print(f"{path.name} {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
