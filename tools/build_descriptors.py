"""Calcula o descritor de cor de cada imagem de database.json.

Usa a mesma formula de ColorMoments.moments() em Image_Processing.js: grelha 3x3,
media e desvio padrao de cada canal RGB, sobre a imagem reduzida a 96x96.

    pip install pillow numpy
    python tools/build_descriptors.py
"""
import json
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent / "ImageSearch"
SIZE = 96
GRID = 3


def descriptor(path):
    image = Image.open(ROOT / path).convert("RGB").resize((SIZE, SIZE), Image.Resampling.BOX)
    pixels = np.asarray(image, dtype=float)
    block = SIZE // GRID
    values = []

    for row in range(GRID):
        for col in range(GRID):
            part = pixels[row * block:(row + 1) * block, col * block:(col + 1) * block]
            for channel in range(3):
                values.append(round(float(part[:, :, channel].mean()), 1))
                values.append(round(float(part[:, :, channel].std()), 1))

    return values


def main():
    images = json.loads((ROOT / "database.json").read_text())["images"]
    paths = [image["path"] for image in images]

    with ThreadPoolExecutor() as pool:
        result = dict(zip(paths, pool.map(descriptor, paths)))

    (ROOT / "descriptors.json").write_text(json.dumps(result, separators=(",", ":")))
    print(f"{len(result)} descriptors saved")


if __name__ == "__main__":
    main()
