from pathlib import Path
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent / "models"
options = ort.SessionOptions()
options.intra_op_num_threads = 1
net = ort.InferenceSession(
    str(ROOT / "features.onnx"), options, providers=["CPUExecutionProvider"]
)


def features(image, texture=False):
    rgb = (
        ImageOps.exif_transpose(image)
        .convert("RGB")
        .resize((224, 224), Image.Resampling.BILINEAR)
    )
    x = np.asarray(rgb, dtype=np.float32) / 255
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    outputs = net.run(None, {"data": x.transpose(2, 0, 1)[None].astype("float32")})
    return (
        np.concatenate([out.ravel() for out in outputs])
        if texture
        else outputs[0].ravel()
    )


dino = ort.InferenceSession(
    str(ROOT / "dino.onnx"), options, providers=["CPUExecutionProvider"]
)


def extract(image, crop):
    if crop not in ("rice", "sugarcane", "maize", "chilli", "cotton"):
        return features(image, True)
    size = 224
    photo = ImageOps.exif_transpose(image).convert("RGB")
    x = (
        np.asarray(photo.resize((size, size), Image.Resampling.BICUBIC), dtype="f")
        / 255
    )
    x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
    tokens = dino.run(None, {"pixel_values": x.transpose(2, 0, 1)[None].astype("f")})[
        0
    ][0]
    return np.concatenate(
        [
            features(photo, crop != "rice"),
            tokens[0],
            tokens[1:].mean(0),
            tokens[1:].std(0),
        ]
    )


def transform(head, x):
    x = (x - head["center"]) / head["scale"]
    parts = np.split(x, head["cuts"], axis=-1)
    return np.concatenate(
        [
            block * w / np.maximum(np.linalg.norm(block, axis=-1, keepdims=True), 1e-7)
            for block, w in zip(parts, head["mix"])
        ],
        axis=-1,
    )


def scores(head, x):
    u = transform(head, x)
    if "anchors" in head:
        sim = u @ head["anchors"].astype("f").T
        u = np.exp((sim - 1) * head["gamma"])
    return u @ head["weights"]


def predict(head, vector):
    z = scores(head, vector).astype(np.float64) * head["temperature"]
    p = np.exp(z - z.max())
    return sorted(
        zip(head["labels"].tolist(), (p / p.sum()).tolist()), key=lambda item: -item[1]
    )
