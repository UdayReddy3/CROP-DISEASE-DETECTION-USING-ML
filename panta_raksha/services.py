from flask import request, jsonify
from . import store, weather, advisor, retrieval
import time, secrets


def register(app, catalog):
    store.setup(app)

    @app.get("/api/history")
    def history():
        return jsonify(store.history())

    @app.delete("/api/history")
    def remove():
        store.clear()
        return jsonify(ok=True)

    @app.get("/api/places")
    def places():
        name = request.args.get("q", "").strip()
        lang = request.args.get("lang", "en")
        if not 2 <= len(name) <= 90 or lang not in advisor.LANGS:
            return jsonify([]), 400
        try:
            return jsonify(weather.places(name, lang))
        except (OSError, ValueError, KeyError, TypeError):
            return jsonify([]), 503

    @app.post("/api/weather")
    def forecast():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify(error="noWeather"), 400
        try:
            result = weather.forecast(float(data["lat"]), float(data["lon"]))
        except (OSError, ValueError, KeyError, TypeError, OverflowError):
            return jsonify(error="noWeather"), 503
        result["id"] = secrets.token_hex(12)
        store.save("weather", result)
        return jsonify(result)

    @app.post("/api/ask")
    def chat():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify(error="error"), 400
        q, c, d = (data.get(k, "") for k in ("q", "crop", "disease"))
        if (
            not all(isinstance(v, str) for v in (q, c, d))
            or not 1 <= len(q.strip()) <= 400
            or (c and c not in catalog)
            or (d and d not in catalog.get(c, []))
        ):
            return jsonify(error="error"), 400
        key = advisor.topic(q)
        # A named condition overrides context only if it matches the selected crop.
        text = " " + advisor.clean(q) + " "
        named = {
            crop
            for crop in catalog
            if any(
                " " + advisor.clean(term) + " " in text
                for term in advisor.words[crop] + aliases.get(crop, [])
            )
        }
        if len(named) == 1 and c not in named:
            c = next(iter(named))
            d = ""
        matches = {
            label
            for label in all_labels
            if any(
                " " + advisor.clean(term) + " " in text
                for term in advisor.words[label] + aliases.get(label, [])
            )
        }
        if not named and len(matches) == 1:
            possible = [k for k in catalog if matches.intersection(catalog[k])]
            if len(possible) == 1 and c != possible[0]:
                c, d = possible[0], ""
        relevant = matches.intersection(catalog.get(c, []))
        if len(named) > 1 or (matches and len(relevant) != 1):
            key = "clarify"
        elif relevant:
            d = next(iter(relevant))
            if key in ("clarify", "spots", "pests", "symptom"):
                key = "treat"
        if key == "treat" and not d:
            key = "symptom"
        answer = dict(q=q, crop=c, disease=d, topic=key)
        if key == "timing":
            records = store.history("weather")
            if (
                records
                and records[0]["data"].get("id") == data.get("weatherId")
                and data.get("weatherId")
                and time.time() - records[0]["at"] < 900
                and time.time() - records[0]["data"]["at"] < 3600
            ):
                answer["weather"] = records[0]["data"]
        lang = data.get("lang", "en")
        answer["notes"] = retrieval.retrieve(
            answer, lang if lang in advisor.LANGS else "en"
        )
        from .conversation import respond
        thread = data.get("thread", "default")
        answer["thread"] = thread[:64] if isinstance(thread, str) else "default"
        respond(answer, lang)
        store.save("chat", answer)
        return jsonify(answer)

    all_labels = set().union(*catalog.values())
    aliases = {
        "rice": ["rice", "paddy", "వరి పంట", "धान की फसल"],
        "chilli": ["chilli", "mirchi", "chili", "మిరప", "మిరపకాయ"],
        "maize": ["corn"],
        "pepper": ["capsicum"],
        "Leaf blast": [
            "rice blast",
            "paddy blast",
            "అగ్గితెగులు",
            "झोंका",
            "ಬ್ಲಾಸ್ಟ್",
            "குலைநோய்",
            "ബ്ലാസ്റ്റ്",
        ],
    }

    @app.post("/api/measure")
    def measure():
        data = request.get_json(silent=True)
        if (
            not isinstance(data, dict)
            or not isinstance(data.get("crop"), str)
            or data["crop"] not in catalog
            or type(data.get("fraction")) not in (int, float)
            or not 0 <= data["fraction"] <= 1
        ):
            return jsonify(error="error"), 400
        store.save("area", dict(crop=data["crop"], fraction=round(data["fraction"], 5)))
        return jsonify(ok=True)

    @app.post("/api/sync")
    def sync():
        items = request.get_json(silent=True)
        if not isinstance(items, list) or len(items) > 100:
            return jsonify(error="error"), 400
        checked = []
        try:
            for item in items:
                d = item["data"]
                c, scores, uid = d["crop"], d["scores"], d["uid"]
                if (
                    not isinstance(uid, str)
                    or len(uid) != 36
                    or not isinstance(scores, list)
                    or len(scores) != len(catalog[c])
                ):
                    raise ValueError
                if sorted(k for k, _ in scores) != sorted(catalog[c]):
                    raise ValueError
                if (
                    any(
                        type(v) not in (int, float) or not 0 <= v <= 1
                        for _, v in scores
                    )
                    or abs(sum(v for _, v in scores) - 1) > 0.0001
                ):
                    raise ValueError
                if type(item["at"]) != int or not 0 < item["at"] <= time.time() + 300:
                    raise ValueError
                checked.append(
                    (
                        item["at"],
                        dict(
                            crop=c,
                            uid=uid,
                            scores=sorted(scores, key=lambda s: -s[1]),
                            lite=True,
                        ),
                    )
                )
        except (KeyError, TypeError, ValueError):
            return jsonify(error="error"), 400
        store.sync(checked)
        return jsonify(ok=True)
