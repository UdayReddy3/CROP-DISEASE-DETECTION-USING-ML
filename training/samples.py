"""Copy one held-out example per crop for the local demonstration."""

import json, sys, zipfile
from pathlib import Path
from .sources import sources
from panta_raksha.model import ROOT


def copy_samples(directory):
    target = ROOT.parent / "panta_raksha/static/samples"
    target.mkdir(exist_ok=True)
    for crop, (key, ref, _) in sources.items():
        r = json.loads((ROOT.parent / "reports" / (crop + ".json")).read_text())
        name = r["test_files"][0]
        with zipfile.ZipFile(directory / (key + ".zip")) as z:
            (target / (crop + (".png" if crop == "cotton" else ".jpg"))).write_bytes(
                z.read(name)
            )
            print(crop, name)


if __name__ == "__main__":
    copy_samples(Path(sys.argv[1]))
