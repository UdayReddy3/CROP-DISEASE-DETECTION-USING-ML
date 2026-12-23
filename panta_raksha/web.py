import json
import numpy as np
from PIL import Image, ImageOps
from flask import Flask, request, jsonify, render_template
from . import advisor, store, services, vision
from .model import ROOT, predict

CROPS = {
    "tomato": "Tomato",
    "potato": "Potato",
    "rice": "Paddy (rice)",
    "cotton": "Cotton",
    "maize": "Maize",
    "sugarcane": "Sugarcane",
    "chilli": "Mirchi (chilli)",
    "pepper": "Bell pepper",
}

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 9 * 1024 * 1024
heads = {}
for crop in CROPS:
    with np.load(ROOT / (crop + ".npz"), allow_pickle=False) as data:
        heads[crop] = dict(data)


catalog = {k: h["labels"].tolist() for k, h in heads.items()}
from . import accounts
services.register(app, catalog)
accounts.register(app)


@app.get("/")
def home():
    rates = {
        k: json.loads((ROOT.parent / "reports" / (k + ".json")).read_text())["metrics"][
            "accuracy"
        ]
        for k in CROPS
    }
    return render_template(
        "index.html",
        crops=CROPS,
        config=dict(
            words=advisor.words,
            catalog=catalog,
            rates=rates,
            samples={},
            care={d: advisor.care(d) for ds in catalog.values() for d in ds},
            refs=advisor.references,
        ),
    )


@app.errorhandler(413)
def oversized(error):
    return jsonify(error="Please choose an image under 8 MB."), 413


@app.get("/sw.js")
def service_worker():
    response = app.send_static_file("sw.js")
    response.headers["Cache-Control"] = "no-cache"
    return response


@app.get("/mobile.onnx")
def mobile():
    from flask import send_file

    return send_file(ROOT / "features.onnx")


@app.post("/explain")
@app.post("/predict")
def classify():
    crop = request.form.get("crop", "")
    photo = request.files.get("photo")
    if (crop not in heads and crop != "auto") or not photo:
        return jsonify(error="Select a supported crop and leaf photo."), 400
    photo.stream.seek(0, 2)
    if photo.stream.tell() > 8 * 1024 * 1024:
        return oversized(None)
    photo.stream.seek(0)
    try:
        with Image.open(photo.stream, formats=["JPEG", "PNG", "WEBP"]) as image:
            if (
                min(image.size) < 96
                or image.width * image.height > 25000000
                or getattr(image, "is_animated", False)
            ):
                return (
                    jsonify(
                        error="Use one still photo, at least 96 pixels per side and up to 25 megapixels."
                    ),
                    400,
                )
            im = ImageOps.exif_transpose(image).convert("RGB")
            crop, error = vision.identify(im, crop)
            if error:
                return jsonify(error=error), 422
            if request.path == "/explain":
                return jsonify(grid=vision.explain(im, crop, heads[crop]))
            vector = vision.vector(im, crop, heads[crop])
    except (OSError, ValueError, Image.DecompressionBombError, SyntaxError):
        return jsonify(error="Upload a readable JPG, PNG or WebP photo."), 400
    scores = predict(heads[crop], vector)
    store.save("scan", dict(crop=crop, scores=scores))
    return jsonify(crop=crop, scores=scores)
