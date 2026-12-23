from io import BytesIO
import tempfile
from pathlib import Path
import json, unittest
from PIL import Image
from panta_raksha.web import app, CROPS, heads, ROOT


class LeafTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(app.config.update, DATABASE=app.config["DATABASE"])
        app.config["DATABASE"] = str(Path(tmp.name) / "test.sqlite3")
        self.client = app.test_client()
        self.client.post("/login", data=dict(mode="register", username="tester", password="example-pass"))

    def send(self, crop, data):
        response = self.client.post(
            "/predict", data={"crop": crop, "photo": (BytesIO(data), "test.jpg")}
        )

        response.request.input_stream.close()
        return response

    def test_catalog_and_predictions(self):
        page = self.client.get("/")
        self.assertEqual(page.status_code, 200)
        for crop, name in CROPS.items():
            with self.subTest(crop=crop):
                self.assertIn(name, page.get_data(as_text=True))
                report = json.loads(
                    (ROOT.parent / "reports" / (crop + ".json")).read_text()
                )
                self.assertEqual(report["labels"], heads[crop]["labels"].tolist())
                path = (
                    ROOT.parent
                    / "panta_raksha/static/samples"
                    / (crop + (".png" if crop == "cotton" else ".jpg"))
                )
                if path.exists():
                    photo = path.read_bytes()
                else:
                    buf = BytesIO()
                    Image.new("RGB", (224, 224), "green").save(buf, "PNG")
                    photo = buf.getvalue()
                response = self.send(crop, photo)
                if not path.exists():
                    self.assertEqual(response.status_code, 422)
                    continue
                self.assertEqual(response.status_code, 200)
                scores = response.json["scores"]
                self.assertEqual(sorted(label for label, _ in scores), report["labels"])
                self.assertAlmostEqual(sum(p for _, p in scores), 1)
                self.assertEqual(scores, sorted(scores, key=lambda x: -x[1]))
                if path.exists():
                    self.assertEqual(
                        scores[0][0], report["predictions"][report["test_files"][0]]
                    )
                print(name, scores[0])

    def test_bad_inputs(self):
        self.assertEqual(self.send("tomato", b"broken").status_code, 400)
        self.assertEqual(self.send("other", b"bad").status_code, 400)
        self.assertEqual(self.send("potato", bytes(8500000)).status_code, 413)
        self.assertEqual(self.client.post("/predict").status_code, 400)

    def test_unchanged_holdout_and_report_counts(self):
        for crop in CROPS:
            with self.subTest(crop=crop):
                old = json.loads(
                    (ROOT.parent / "training/baseline" / (crop + ".json")).read_text()
                )
                new = json.loads(
                    (ROOT.parent / "reports" / (crop + ".json")).read_text()
                )
                self.assertEqual(old["test_files"], new["test_files"])
                self.assertEqual(set(new["predictions"]), set(new["test_files"]))
                self.assertEqual(sum(map(sum, new["confusion"])), new["test"])
                hits = sum(row[i] for i, row in enumerate(new["confusion"]))
                self.assertAlmostEqual(hits / new["test"], new["metrics"]["accuracy"])
                self.assertEqual(old["labels"], new["labels"])
                self.assertEqual(
                    new["selected"]["accuracy"],
                    max(t["accuracy"] for t in new["trials"]),
                )
