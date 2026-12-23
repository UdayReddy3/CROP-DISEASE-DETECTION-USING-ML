"""Fit the crop identifier and small browser heads from frozen MobileNet features."""

from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import tarfile, json, sys
import numpy as np
from PIL import Image
from sklearn.linear_model import LogisticRegression
from panta_raksha.model import features, ROOT
from .sources import sources


def negative_images(path):
    def encode(row):
        im = Image.fromarray(row[1:].reshape(3, 32, 32).transpose(1, 2, 0))
        return features(im)

    result = []
    with tarfile.open(path, "r:gz") as archive, ThreadPoolExecutor(6) as pool:
        for split, n in [("data_batch_1", 2000), ("test_batch", 400)]:
            raw = archive.extractfile("cifar-10-batches-bin/" + split + ".bin").read(
                n * 3073
            )
            result.append(
                np.array(
                    list(pool.map(encode, np.frombuffer(raw, "uint8").reshape(n, 3073)))
                )
            )
    return result


def run(cache, archive):
    chunks = []
    records = {}
    metrics = {}

    def fit(name, x, y, test):
        scale = np.linalg.norm(x, axis=1, keepdims=True)
        x = x / np.maximum(scale, 1e-6)
        model = LogisticRegression(C=40, max_iter=600, class_weight="balanced").fit(
            x[~test], y[~test]
        )
        rows = np.column_stack([model.coef_, model.intercept_])
        if len(rows) == 1:
            rows = np.vstack([np.zeros_like(rows), rows])
        records[name] = dict(start=len(chunks), labels=model.classes_.tolist())
        chunks.extend(rows)
        pred = model.predict(x[test])
        truth = y[test]
        metrics[name] = {}
        for label in sorted(set(truth)):
            chosen = truth == label
            metrics[name][str(label)] = [
                int(sum(pred[chosen] == label)),
                int(sum(chosen)),
            ]
        print(name, len(pred), np.mean(pred == truth), flush=True)

    X = []
    Y = []
    flags = []
    for crop in sources:
        with np.load(cache / (crop + ".npz")) as d:
            x, y, test = d["x"][:, :1280], d["y"], d["test"]
        fit(crop, x, y, test)
        X.append(x)
        Y.extend([crop] * len(y))
        flags.extend(test)
    for i, x in enumerate(negative_images(archive)):
        X.append(x)
        Y.extend(["other"] * len(x))
        flags.extend([bool(i)] * len(x))
    fit("auto", np.vstack(X), np.array(Y), np.array(flags))
    assets = ROOT.parent / "panta_raksha/static/lite"
    np.asarray(chunks, dtype="<f4").tofile(assets / "weights.bin")
    (assets / "labels.json").write_text(json.dumps(records))
    (ROOT.parent / "reports_portable.json").write_text(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    run(Path(sys.argv[1]), sys.argv[2])
