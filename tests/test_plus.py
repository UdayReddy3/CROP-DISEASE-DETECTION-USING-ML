from io import BytesIO
import tempfile, time, unittest, uuid, os, json
from pathlib import Path
from unittest.mock import patch
from PIL import Image
from panta_raksha.web import app, ROOT
from panta_raksha import retrieval, weather
from .test_farm import fixture


class Plus(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(app.config.update, DATABASE=app.config["DATABASE"])
        app.config["DATABASE"] = str(Path(tmp.name) / "test.sqlite3")
        self.client = app.test_client()
        self.client.post("/login", data=dict(mode="register", username="tester", password="example-pass"))

    def test_crop_and_occlusion(self):
        sample = ROOT.parent / "panta_raksha/static/samples/tomato.jpg"
        if not sample.is_file():
            self.skipTest("optional sample missing")
        for path in ["/predict", "/explain"]:
            response = self.client.post(
                path,
                data=dict(
                    crop="auto", photo=(BytesIO(sample.read_bytes()), "leaf.jpg")
                ),
            )
            self.assertEqual(response.status_code, 200)
            if path == "/predict":
                self.assertEqual(response.json["crop"], "tomato")
            else:
                self.assertEqual(len(response.json["grid"]), 25)
        self.assertEqual(len(self.client.get("/api/history").json), 1)

    def test_flat(self):
        buf = BytesIO()
        Image.new("RGB", (220, 220), "green").save(buf, "PNG")
        buf.seek(0)
        response = self.client.post(
            "/predict", data={"crop": "auto", "photo": (buf, "sample.png")}
        )
        self.assertEqual(response.status_code, 422)
        self.assertEqual(response.json["error"], "blur")

    def test_sync(self):
        event = {
            "at": int(time.time()),
            "data": {
                "crop": "pepper",
                "uid": str(uuid.uuid4()),
                "scores": [["Healthy", 0.8], ["Bacterial spot", 0.2]],
            },
        }
        for _ in range(2):
            self.assertEqual(
                self.client.post("/api/sync", json=[event]).status_code, 200
            )
        self.assertEqual(len(self.client.get("/api/history").json), 1)
        event["data"]["scores"][0][1] = 0.99
        self.assertEqual(self.client.post("/api/sync", json=[event]).status_code, 400)

    def test_area(self):
        self.assertEqual(
            self.client.post(
                "/api/measure", json=dict(crop="rice", fraction=2)
            ).status_code,
            400,
        )
        self.assertTrue(
            self.client.post(
                "/api/measure", json=dict(crop="rice", fraction=0.12)
            ).json["ok"]
        )

    def test_watch(self):
        data = fixture()
        data["hourly"]["relative_humidity_2m"] = [95] * 25
        self.assertEqual(weather.screen(data, 3600)["watch"], dict(rice=24, potato=24))

    def test_local_retrieval(self):
        q = dict(q="How to identify leaf blast?", topic="treat", disease="Leaf blast")
        with patch.dict(os.environ, PANTA_RAKSHA_OLLAMA_MODEL="fake"), patch.object(
            retrieval, "urlopen"
        ) as call:
            call.return_value.__enter__.return_value.read.return_value = json.dumps(
                {"response": '{"notes":["blastCare"]}'}
            )
            self.assertEqual(retrieval.retrieve(q, "en")[0]["key"], "blastCare")
            self.assertTrue(call.called)
            call.side_effect = OSError()
            self.assertEqual(retrieval.retrieve(q, "te")[0]["key"], "blastCare")
