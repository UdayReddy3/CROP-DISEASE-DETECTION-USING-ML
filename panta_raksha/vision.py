"""Crop routing, input checks and model-specific occlusion maps."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageOps
from .model import extract, features, predict, scores

lite = Path(__file__).parent / "static/lite"
routing = json.loads((lite / "labels.json").read_text())["auto"]
weights = np.fromfile(lite / "weights.bin", dtype="<f4").reshape(-1, 1281)[
    routing["start"] :
]
pool = ThreadPoolExecutor(3)


def identify(im, requested):
    pixels = np.array(im.resize((224, 224), Image.Resampling.BILINEAR), dtype="f")
    gray = pixels.mean(2)
    lap = (
        4 * gray[1:-1, 1:-1]
        - gray[:-2, 1:-1]
        - gray[2:, 1:-1]
        - gray[1:-1, :-2]
        - gray[1:-1, 2:]
    )
    if lap.var() < 9 or gray.std() < 7:
        return None, "blur"
    rgb = pixels.max(2) - pixels.min(2)
    if (rgb > 18).mean() < 0.025:
        return None, "unsupported"
    vec = features(im)
    logits = weights[:, :-1] @ (vec / max(np.linalg.norm(vec), 1e-6)) + weights[:, -1]
    p = np.exp(logits - logits.max())
    p /= p.sum()
    name = routing["labels"][p.argmax()]
    if name == "other" or p.max() < 0.45:
        return None, "unsupported"
    if requested == "auto" and p.max() < 0.70:
        return None, "unsure"
    if requested != "auto" and requested != name and p.max() > 0.90:
        return None, "mismatch"
    return (name if requested == "auto" else requested), None


def vector(im, crop, head):
    v = extract(im, crop)
    if head["mirror"]:
        v = (v + extract(ImageOps.mirror(im), crop)) * 0.5
    return v


def explain(im, crop, head):
    # Score changes on the same server classifier, before softmax saturation.
    base = scores(head, vector(im, crop, head))
    chosen = int(base.argmax())
    small = im.resize((224, 224))
    neutral = tuple(np.asarray(small).mean((0, 1)).astype(int).tolist())

    def drop(i):
        masked = im.copy()
        x, y = i % 5, i // 5
        w, h = im.size
        masked.paste(
            neutral, (x * w // 5, y * h // 5, (x + 1) * w // 5, (y + 1) * h // 5)
        )
        return float(base[chosen] - scores(head, vector(masked, crop, head))[chosen])

    return list(pool.map(drop, range(25)))
