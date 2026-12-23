from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch, MagicMock
import json

from panta_raksha.web import app


class AccountTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.addCleanup(app.config.update, DATABASE=app.config["DATABASE"])
        app.config["DATABASE"] = str(Path(tmp.name)/"accounts.db")
        self.a = app.test_client()
        self.b = app.test_client()
        self.info = dict(username="farmer", password="test-password")

    def test_sessions(self):
        self.assertEqual(self.a.get("/").status_code,302)
        for path in ("/predict","/api/ask","/explain"):
            self.assertEqual(self.a.post(path).status_code,401)
        self.assertEqual(self.a.post("/login",data=self.info).status_code,401)
        self.a.post("/login",data=dict(mode="register",**self.info))
        self.assertEqual(self.b.post("/login",data=dict(mode="register",**self.info)).status_code,409)
        self.b.post("/login",data=dict(mode="register",username="second",password="test-password"))
        response = self.a.post("/api/ask",json=dict(q="What is rice blast?"))
        self.assertEqual(response.json["crop"],"rice")
        self.assertEqual(self.b.get("/api/history").json,[])
        self.assertEqual(self.a.get("/api/history",headers={"X-Account":"different"}).status_code,401)
        self.a.post("/logout")
        self.assertEqual(self.a.get("/api/history").status_code,401)
        self.a.post("/login",data=self.info)
        self.assertEqual(len(self.a.get("/api/history").json),1)

    def test_free_text(self):
        self.a.post("/login",data=dict(mode="register",**self.info))
        a=self.a.post("/api/ask",json=dict(q="When to irrigate?")).json
        self.assertEqual((a["topic"],a["crop"]),("water",""))
        with patch.dict("os.environ",PANTA_CHAT_MODEL="demo"), patch("panta_raksha.conversation.urlopen") as call:
            call.return_value.__enter__.return_value.read.return_value=json.dumps(dict(message=dict(content="Hello!")))
            self.assertEqual(self.a.post("/api/ask",json=dict(q="hello")).json["reply"],"Hello!")
            call.side_effect=OSError()
            self.assertEqual(self.a.post("/api/ask",json=dict(q="hello")).json["topic"],"intro")
