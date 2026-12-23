"""Build feature arrays after excluding the original test IDs and their exact duplicates."""

import hashlib, json, random, zipfile
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from pathlib import Path
import numpy as np
from PIL import Image
from panta_raksha.model import ROOT, extract
from .sources import sources


def embed(data, crop):
    with Image.open(BytesIO(data)) as im:
        return extract(im, crop)


def rice_files(archive):
    # Keep only single-label RLS leaf images. R6K blast filenames conflict
    # with class 6 in data.yaml. Neck blast concerns a different plant part.
    groups = {}
    for name in archive.namelist():
        if not name.endswith(".txt") or not Path(name).name.startswith("rls_"):
            continue
        classes = {
            line.split()[0]
            for line in archive.read(name).decode().splitlines()
            if line.strip()
        }
        if len(classes) == 1:
            photo = name.replace("/labels/", "/images/")[:-4] + ".jpg"
            groups.setdefault(classes.pop(), []).append(photo)
    return groups


def prepare(crop, directory, cache):
    key, ref, mapping = sources[crop]
    old = json.loads((ROOT.parent / "training/baseline" / (crop + ".json")).read_text())
    held = set(old["test_files"])
    rng = random.Random(42)
    with zipfile.ZipFile(directory / (key + ".zip")) as z, ThreadPoolExecutor(
        7
    ) as pool:
        seen = {hashlib.sha256(z.read(f)).digest() for f in held}
        rows = []
        rice = rice_files(z) if crop == "rice" else None
        for folder, label in mapping.items():
            names = sorted(
                rice[folder]
                if rice
                else [
                    f
                    for f in z.namelist()
                    if Path(f).parent.name == folder
                    and Path(f).suffix.lower() in {".jpg", ".png", ".jpeg", ".webp"}
                ]
            )
            rng.shuffle(names)
            count = 0
            for f in names:
                if f in held:
                    rows.append((f, label, True))
                    continue
                if crop != "maize" and count >= 700:
                    continue
                digest = hashlib.sha256(z.read(f)).digest()
                if digest in seen:
                    continue
                seen.add(digest)
                rows.append((f, label, False))
                count += 1
        files, y, test = map(np.array, zip(*rows))
        assert set(files[test]) == held
        vec = []
        for i in range(0, len(rows), 100):
            vec.extend(
                pool.map(
                    lambda data: embed(data, crop), map(z.read, files[i : i + 100])
                )
            )
            if i % 500 == 0:
                print(crop, i, len(rows), flush=True)
        np.savez(cache / (crop + ".npz"), x=np.array(vec), y=y, test=test, files=files)


if __name__ == "__main__":
    import sys

    cache = Path("cache")
    cache.mkdir(exist_ok=True)
    for crop in sys.argv[2:] or sources:
        prepare(crop, Path(sys.argv[1]), cache)
