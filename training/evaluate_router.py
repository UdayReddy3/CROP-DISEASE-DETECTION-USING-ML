"""Measure actual crop routing and lightweight disease prediction separately."""

import sys, json, zipfile
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import numpy as np
from PIL import Image
from .sources import sources
from panta_raksha.model import ROOT
from panta_raksha.vision import identify, lite


def run(directory, cache):
    report = {}
    matrix = np.fromfile(lite / "weights.bin", dtype="<f4").reshape(-1, 1281)
    heads = json.loads((lite / "labels.json").read_text())
    with ThreadPoolExecutor(6) as workers:
        for crop, (archive, _, _) in sources.items():
            with np.load(cache / (crop + ".npz")) as data:
                test = data["test"]
                files = data["files"][test]
                y = data["y"][test]
                x = data["x"][test, :1280]
            with zipfile.ZipFile(directory / (archive + ".zip")) as z:

                def check(data):
                    with Image.open(BytesIO(data)) as im:
                        from PIL import ImageOps

                        return identify(
                            ImageOps.exif_transpose(im).convert("RGB"), "auto"
                        )[0]

                names = np.array(
                    list(workers.map(check, map(z.read, files))), dtype=object
                )
            rec = json.loads((ROOT.parent / "reports" / (crop + ".json")).read_text())
            correct = np.array([rec["predictions"][f] for f in files]) == y
            start = heads[crop]["start"]
            labels = np.array(heads[crop]["labels"])
            w = matrix[start : start + len(labels)]
            small = (
                labels[
                    (
                        x
                        / np.maximum(np.linalg.norm(x, axis=1, keepdims=True), 1e-6)
                        @ w[:, :-1].T
                        + w[:, -1]
                    ).argmax(1)
                ]
                == y
            )
            report[crop] = dict(
                test=len(y),
                rejected=int(sum(n is None for n in names)),
                routed=int(sum(names == crop)),
                correct_full=int(sum((names == crop) & correct)),
                correct_lite_python=int(sum((names == crop) & small)),
            )
            print(crop, report[crop], flush=True)
    (ROOT.parent / "routing.json").write_text(json.dumps(report, indent=2))


if __name__ == "__main__":
    run(Path(sys.argv[1]), Path(sys.argv[2]))
