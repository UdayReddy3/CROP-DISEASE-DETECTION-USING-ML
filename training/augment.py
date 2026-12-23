from panta_raksha.model import extract
from PIL import Image, ImageOps
import sys, zipfile
import numpy as np
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from io import BytesIO


def flip(data):
    with Image.open(BytesIO(data)) as im:
        return extract(ImageOps.mirror(ImageOps.exif_transpose(im)), "rice")


def prepare(directory):
    data = np.load("cache/rice.npz")
    with zipfile.ZipFile(directory / "paddy.zip") as archive, ThreadPoolExecutor(
        4
    ) as pool:
        result = []
        names = data["files"]
        for i in range(0, len(names), 100):
            result.extend(pool.map(flip, map(archive.read, names[i : i + 100])))
            if i % 500 == 0:
                print(i, flush=True)
        np.save("cache/mirror.npy", np.array(result))


if __name__ == "__main__":
    prepare(Path(sys.argv[1]))
