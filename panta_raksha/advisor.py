"""Offline character n-gram retrieval. Reply keys map to curated topic templates."""

from pathlib import Path
import json, math, unicodedata
from collections import Counter, defaultdict

ROOT = Path(__file__).parent
LANGS = ("en", "te", "hi", "ta", "ml", "kn")
words = {}
for line in (ROOT / "words.txt").read_text(encoding="utf8").splitlines():
    key, *texts = line.split("|")
    assert len(texts) == 6 and all(texts) and key not in words
    words[key] = texts


def clean(text):
    text = unicodedata.normalize("NFC", text.casefold())
    return " ".join(
        "".join(
            ch if unicodedata.category(ch)[0] in "LMN" else " " for ch in text
        ).split()
    )


def grams(text):
    return Counter(
        s[i : i + n]
        for word in text.split()
        for s in ["^" + word + "$"]
        for n in (2, 3, 4)
        for i in range(len(s) - n + 1)
    )


def fit():
    examples = {}
    for line in (ROOT / "topics.txt").read_text(encoding="utf8").splitlines():
        label, *phrases = line.split("|")
        if label in ("feed", "water", "timing", "treat"):
            phrases += words[label]
        for phrase in phrases:
            examples[clean(phrase)] = label
    df = Counter()
    for text in examples:
        df.update(grams(text).keys())
    idf = {k: math.log((len(examples) + 1) / (v + 1)) + 1 for k, v in df.items()}
    (ROOT / "assistant.json").write_text(
        json.dumps(dict(examples=examples, idf=idf), ensure_ascii=False),
        encoding="utf8",
    )
    print(len(examples), "training phrases", len(idf), "features")


def vector(text, idf):
    weights = {k: v * idf.get(k, 4) for k, v in grams(text).items()}
    norm = math.sqrt(sum(v * v for v in weights.values())) or 1
    return {k: v / norm for k, v in weights.items()}


def load():
    data = json.loads((ROOT / "assistant.json").read_text(encoding="utf8"))
    return data["idf"], [
        (t, k, vector(t, data["idf"])) for t, k in data["examples"].items()
    ]


def topic(question):
    q = clean(question)
    if not q:
        return "clarify"
    scores = defaultdict(float)
    query = vector(q, idf)
    for phrase, key, v in index:
        if q == phrase:
            return key
        similarity = sum(val * query.get(g, 0) for g, val in v.items())
        if " " + phrase + " " in " " + q + " " and key != "intro":
            similarity = max(similarity, 0.80 + min(len(phrase), 14) * 0.01)
        scores[key] = max(scores[key], similarity)
    for k in ["label", "timing", "feed", "water"]:
        if scores[k] >= 0.8:
            return k
    a, b = sorted(scores, key=scores.get, reverse=True)[:2]
    return (
        a
        if scores[a] >= 0.42 and (scores[a] >= 0.8 or scores[a] - scores[b] > 0.07)
        else "clarify"
    )


def care(d):
    specific = {
        "Leaf blast": "blastCare",
        "Bacterial leaf blight": "bbCare",
        "Late blight": "lateCare",
        "Early blight": "earlyCare",
    }
    if d in specific:
        return specific[d]
    if d == "Healthy":
        return "normal"
    if d in ("Leaf curl", "Yellowing", "Yellow leaf"):
        return "symptom"
    if d in ("Two-spotted spider mite", "Hispa damage"):
        return "pests"
    if "virus" in d.lower() or d == "Mosaic":
        return "virus"
    if "wilt" in d or d == "Red rot":
        return "wilt"
    return "spots"


base = "https://agritech.tnau.ac.in/"
pot = base + "horticulture/pdf/tech_bulletin/Guidde%20for%20Seed%20Potatos.pdf#page=14"
references = {
    "sugarcane": {
        "Rust": [
            "manco",
            "https://www.agritech.tnau.ac.in/crop_protection/sugarcane_diseases/sugarcane_d3.html",
        ]
    },
    "tomato": {
        "Late blight": ["azoxy", base + "crop_protection/tomato_diseases_8.html"],
        "Early blight": ["manco", base + "crop_protection/tomato_diseases_2.html"],
    },
    "potato": {
        "Early blight": ["manco", pot],
        "Late blight": ["manco", base + "crop_protection/crop_pdf/potato.pdf#page=12"],
    },
    "rice": {
        "Brown spot": ["manco", base + "expert_system/paddy/cpdisbrownspot.html"],
        "Leaf blast": [
            "azoxy",
            base + "pdf/ifpri%20merfs/Final%20English%20Manual.pdf#page=45",
        ],
    },
    "cotton": {
        "Alternaria leaf spot": [
            "copper",
            "https://www.agritech.tnau.ac.in/crop_protection/cotton_diseases/cotton_d6.html",
        ]
    },
    "maize": {
        "Leaf blight": [
            "manco",
            base + "crop_protection/maize_disease_new/maize_2.html",
        ],
        "Common rust": [
            "tebu",
            base + "crop_protection/maize_disease_new/maize_4.html",
        ],
    },
}
if __name__ == "__main__":
    fit()
else:
    idf, index = load()
