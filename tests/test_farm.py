import tempfile, unittest, time
from pathlib import Path
from unittest.mock import patch
from panta_raksha.web import app, catalog
from panta_raksha import weather, advisor


def fixture():
    return dict(
        current=dict(time=3600, wind_speed_10m=10, temperature_2m=22, precipitation=0),
        hourly=dict(
            time=list(range(3600, 26 * 3600, 3600)),
            precipitation=[0] * 25,
            precipitation_probability=[0] * 25,
            temperature_2m=[23] * 25,
            wind_speed_10m=[10] * 25,
            wind_gusts_10m=[15] * 25,
        ),
    )


class FarmTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(app.config.update, DATABASE=app.config["DATABASE"])
        app.config["DATABASE"] = str(Path(tmp.name) / "test.db")
        self.client = app.test_client()
        self.client.post("/login", data=dict(mode="register", username="tester", password="example-pass"))

    def ask(self, q, **kwargs):
        return self.client.post(
            "/api/ask", json=dict(q=q, crop="tomato", **kwargs)
        ).json

    def test_translation_coverage(self):
        for key in list(catalog) + [d for labels in catalog.values() for d in labels]:
            self.assertTrue(all(advisor.words[key]))
        for crop, refs in advisor.references.items():
            for d, (key, link) in refs.items():
                self.assertIn(d, catalog[crop])
                self.assertIn(key, advisor.words)
                self.assertIn("agritech.tnau.ac.in/", link)

    def test_conversation(self):
        for q in [
            "What should I do for rice blast?",
            "వరి అగ్గి తెగులు చికిత్స",
            "धान में पत्ती झोंका रोग की दवा",
            "நெல் இலைக் குலைநோய் சிகிச்சை",
            "നെല്ല് ഇല കുലവാട്ടം ചികിത്സ",
            "ಭತ್ತ ಎಲೆ ಬೆಂಕಿ ರೋಗ ಚಿಕಿತ್ಸೆ",
        ]:
            a = self.ask(q)
            self.assertEqual(
                (a["topic"], a["crop"], a["disease"]),
                ("treat", "rice", "Leaf blast"),
                q,
            )
        for q in [
            "which fertilizer is best",
            "ఎరువు ఏది",
            "खाद बताओ",
            "உரம் எது",
            "വളം ഏത്",
            "ಗೊಬ್ಬರ ಯಾವುದು",
        ]:
            self.assertEqual(self.ask(q)["topic"], "feed", q)
        self.assertEqual(self.ask("How much pesticide per acre?")["topic"], "label")
        self.assertEqual(self.ask("write a poem about trains")["topic"], "clarify")
        self.assertEqual(self.ask("tomato and rice treatment")["topic"], "clarify")

    def test_history_isolation(self):
        self.ask("hello")
        self.assertEqual(app.test_client().get("/api/history").status_code, 401)
        self.assertEqual(len(self.client.get("/api/history").json), 1)
        self.client.delete("/api/history")
        self.assertFalse(self.client.get("/api/history").json)

    def test_forecast(self):
        f = fixture()
        self.assertFalse(weather.screen(f, 3600)["spray"])
        f["hourly"]["precipitation"][2] = 11
        f["hourly"]["wind_gusts_10m"][5] = 30
        r = weather.screen(f, 3600)
        self.assertEqual(r["spray"], ["rainRisk", "windRisk"])
        self.assertEqual(r["soil"], ["runoff"])
        with self.assertRaises(ValueError):
            weather.screen(f, 9000)
        f["hourly"]["precipitation"][1] = None
        with self.assertRaises(ValueError):
            weather.screen(f, 3600)

    def test_weather_chat_context(self):
        w = weather.screen(fixture(), 3600)
        w["at"] = int(time.time())
        with patch.object(weather, "forecast", return_value=w):
            response = self.client.post(
                "/api/weather", json={"lat": 17.38, "lon": 78.49}
            ).json
        self.assertNotIn("weather", self.ask("Can I spray now?"))
        self.assertIn("weather", self.ask("Can I spray now?", weatherId=response["id"]))
        for r in self.client.get("/api/history").json:
            self.assertNotIn("lat", r["data"])
            self.assertNotIn("lon", r["data"])
