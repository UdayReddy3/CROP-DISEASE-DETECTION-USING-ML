"""Replay held-out files from the source ZIPs through the web app."""

import argparse
from io import BytesIO
import json
from pathlib import Path
import random
from zipfile import ZipFile

from panta_raksha.web import app, ROOT
from .sources import sources


def verify(directory, count):
    import tempfile, secrets
    with tempfile.TemporaryDirectory() as work:
        old = app.config["DATABASE"]
        try:
            app.config["DATABASE"] = str(Path(work) / "verify.db")
            client = app.test_client()
            client.post("/login", data=dict(mode="register", username="verify", password=secrets.token_urlsafe()))
            replay(client, directory, count)
        finally:
            app.config["DATABASE"] = old


def replay(client, directory, count):
    for crop, (key, _, _) in sources.items():
        report = json.loads((ROOT.parent / "reports" / (crop + ".json")).read_text())
        items = sorted(report["predictions"].items())
        if count:
            items = random.Random(2026).sample(items, min(count, len(items)))
        skipped = 0
        with ZipFile(directory / (key + ".zip")) as archive:
            for name, expected in items:
                data = {
                    "crop": crop,
                    "photo": (BytesIO(archive.read(name)), name.split("/")[-1]),
                }
                response = client.post("/predict", data=data)
                if response.status_code == 422:
                    skipped += 1
                    continue
                if (
                    response.status_code != 200
                    or response.json["scores"][0][0] != expected
                ):
                    raise ValueError(
                        f"{crop} prediction mismatch: {name}, expected {expected}, received {response.json}"
                    )
        print(
            crop,
            len(items) - skipped,
            "predictions verified,",
            skipped,
            "rejected by quality or routing checks",
            flush=True,
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("directory", type=Path)
    parser.add_argument(
        "--count", type=int, default=5, help="Images per crop, use 0 for all"
    )
    args = parser.parse_args()
    verify(args.directory, args.count)
