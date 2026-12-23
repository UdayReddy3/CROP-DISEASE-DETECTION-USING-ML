"""Select features on a training-only validation split, then evaluate once."""

import json, sys
from pathlib import Path
import numpy as np
from scipy.linalg import solve
from sklearn.metrics import classification_report, confusion_matrix, log_loss
from sklearn.model_selection import train_test_split, StratifiedKFold
from panta_raksha.model import ROOT, transform, scores
from .sources import sources


def transform_params(x, crop, mix):
    widths = [1280, 384, 384, 384] if crop == "rice" else [1280, 192, 384, 576, 960]
    if crop in ("sugarcane", "maize", "cotton", "chilli"):
        widths.extend([384] * 3)
    assert sum(widths) == x.shape[1]
    return dict(
        center=x.mean(0),
        scale=np.sqrt(x.std(0) + 0.0001),
        cuts=np.cumsum(widths)[:-1],
        mix=np.sqrt(np.array(mix, dtype="f") / sum(mix)),
    )


def fit_kernel(u, y, gamma, alpha):
    if gamma:
        anchors = u.astype("e")
        k = np.exp((u @ u.T - 1) * gamma)
    else:
        k = u @ u.T
    k.flat[:: len(k) + 1] += alpha
    coef = solve(k, y, assume_a="pos", check_finite=False)
    if gamma:
        return dict(anchors=anchors, gamma=np.float32(gamma), weights=coef)
    return dict(weights=u.T @ coef)


def train(crop):
    old = json.loads((ROOT.parent / "training/baseline" / (crop + ".json")).read_text())
    with np.load(Path("cache") / (crop + ".npz")) as data:
        x, y, files, test = [data[k] for k in ("x", "y", "files", "test")]
    assert (
        set(files[test]) == set(old["test_files"]) and len(files[test]) == old["test"]
    )
    labels, idx = np.unique(y, return_inverse=True)
    target = np.eye(len(labels), dtype="f")[idx]
    ids = np.where(~test)[0]
    tr, va = train_test_split(ids, stratify=y[ids], test_size=0.22, random_state=2026)
    folds = [(tr, va)]
    if crop == "chilli":
        cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=2026)
        folds = [(ids[a], ids[b]) for a, b in cv.split(ids, y[ids])]
    validation_ids = np.concatenate([v for _, v in folds])
    mixes = (
        [[1, 0, 0, 0], [0, 1, 1, 1], [1, 1, 1, 1], [1, 2, 4, 1]]
        if crop == "rice"
        else [[1, 0, 0, 0, 0], [1, 1, 1, 1, 1], [4, 0, 1, 2, 3]]
    )
    if crop in ("sugarcane", "maize", "cotton", "chilli"):
        mixes = [v + [0, 0, 0] for v in mixes] + [
            [1, 0, 0, 0, 0, 1, 1, 1],
            [1, 1, 1, 1, 1, 2, 3, 1],
            [0, 0, 0, 0, 0, 1, 1, 1],
        ]
    variants = {"original": x}
    if crop == "rice":
        variants["mirror_mean"] = (x + np.load("cache/mirror.npy")) * 0.5
    trials = []
    for view, values in variants.items():
        for mix in mixes:
            settings = [(0, 0.15), (0, 1.0), (1.5, 0.04), (3.0, 0.03)]
            predictions = {pair: [] for pair in settings}
            for tr, va in folds:
                params = transform_params(values[tr], crop, mix)
                u = transform(params, values[tr])
                kernel = u @ u.T
                cross = transform(params, values[va]) @ u.T
                for gamma, alpha in settings:
                    k = np.exp((kernel - 1) * gamma) if gamma else kernel.copy()
                    k.flat[:: len(k) + 1] += alpha
                    coef = solve(k, target[tr], assume_a="pos", check_finite=False)
                    raw = (np.exp((cross - 1) * gamma) if gamma else cross) @ coef
                    predictions[gamma, alpha].append(raw)
            for (gamma, alpha), parts in predictions.items():
                raw = np.concatenate(parts)
                acc = float(np.mean(raw.argmax(1) == idx[validation_ids]))
                losses = []
                for t in [4, 6, 8, 10, 12, 16, 20, 25, 32, 45, 64]:
                    p = np.exp((raw - raw.max(1, keepdims=True)) * t)
                    loss = log_loss(
                        idx[validation_ids],
                        p / p.sum(1, keepdims=True),
                        labels=np.arange(len(labels)),
                    )
                    losses.append((loss, t))
                loss, temp = min(losses)
                trials.append(
                    dict(
                        view=view,
                        mix=mix,
                        gamma=gamma,
                        alpha=alpha,
                        accuracy=acc,
                        loss=float(loss),
                        temperature=temp,
                    )
                )
    best = min(trials, key=lambda r: (-r["accuracy"], r["loss"]))
    print(crop, "validation", best, flush=True)
    x = variants[best["view"]]
    params = transform_params(x[ids], crop, best["mix"])
    head = dict(
        **params,
        **fit_kernel(
            transform(params, x[ids]), target[ids], best["gamma"], best["alpha"]
        ),
        labels=labels,
        mirror=best["view"] == "mirror_mean",
        temperature=np.float32(best["temperature"])
    )
    np.savez_compressed(ROOT / (crop + ".npz"), **head)
    pred = labels[scores(head, x[test]).argmax(1)]
    metrics = classification_report(y[test], pred, output_dict=True, zero_division=0)
    report = dict(
        dataset=old["dataset"],
        train=len(ids),
        test=len(pred),
        metrics=metrics,
        labels=labels.tolist(),
        confusion=confusion_matrix(y[test], pred).tolist(),
        baseline=old["metrics"]["accuracy"],
        validation_size=len(validation_ids),
        validation_folds=len(folds),
        selected=best,
        trials=trials,
        test_files=old["test_files"],
        predictions=dict(zip(files[test].tolist(), pred.tolist())),
    )
    (ROOT.parent / "reports" / (crop + ".json")).write_text(
        json.dumps(report, indent=2)
    )
    print(crop, "test", metrics["accuracy"], flush=True)


if __name__ == "__main__":
    for crop in sys.argv[1:] or sources:
        train(crop)
