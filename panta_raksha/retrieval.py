"""Retrieve multilingual reference passages. Optional local model composes an extractive answer."""

import os, json
from urllib.request import Request, urlopen
from .advisor import words, clean, vector, idf, LANGS, care

sources = {
    "blastCare": "https://www.agritech.tnau.ac.in/expert_system/paddy/cpdisblast.html",
    "bbCare": "https://www.agritech.tnau.ac.in/crop_protection/rice_diseases/rice_3.html",
    "earlyCare": "https://agritech.tnau.ac.in/crop_protection/tomato_diseases_2.html",
    "lateCare": "https://agritech.tnau.ac.in/crop_protection/tomato_diseases_8.html",
    "fertAdvice": "https://soilhealth.dac.gov.in/files/FAQ_Final_English.pdf",
    "field": "https://blog-crop-news.extension.umn.edu/2025/06/best-practices-for-postemergence-weed.html",
    "pests": "https://extension.umn.edu/yard-and-garden-insects/spider-mites",
    "virus": "https://blog-fruit-vegetable-ipm.extension.umn.edu/2018/10/how-to-disinfect-tools-and-equipment.html",
    "spots": "https://blog-fruit-vegetable-ipm.extension.umn.edu/2018/10/how-to-disinfect-tools-and-equipment.html",
}
passages = [(k, vector(clean(text), idf)) for k in sources for text in words[k]]


def retrieve(answer, lang):
    q = vector(clean(answer["q"]), idf)
    ranks = {}
    for k, v in passages:
        sim = sum(q.get(token, 0) * w for token, w in v.items())
        ranks[k] = max(ranks.get(k, 0), sim)
    context = care(answer["disease"]) if answer["disease"] else ""
    primary = {"feed": "fertAdvice", "timing": "field", "treat": context}.get(
        answer["topic"], answer["topic"]
    )
    if primary in ranks:
        ranks[primary] += 1
    candidates = [
        k
        for k in sorted(ranks, key=ranks.get, reverse=True)
        if ranks[k] >= 0.29 and (not k.endswith("Care") or k == context)
    ]
    if answer["topic"] in ("intro", "label"):
        return []
    candidates = candidates[:3]
    model = os.getenv("PANTA_RAKSHA_OLLAMA_MODEL")
    if model and candidates:
        # Constrain generation to existing passage IDs. Never render free-form chemical advice.
        try:
            notes = {k: words[k][LANGS.index(lang)] for k in candidates}
            payload = dict(
                model=model,
                stream=False,
                options={"temperature": 0},
                prompt="Compose an extractive answer using only one or two relevant passage IDs in reading order. Return a JSON object with a notes array. Question: "
                + answer["q"]
                + " Passages: "
                + json.dumps(notes, ensure_ascii=False),
                format={
                    "type": "object",
                    "properties": {
                        "notes": {
                            "type": "array",
                            "items": {"type": "string", "enum": candidates},
                        }
                    },
                    "required": ["notes"],
                },
            )
            req = Request(
                "http://127.0.0.1:11434/api/generate",
                json.dumps(payload).encode(),
                {"Content-Type": "application/json"},
            )
            with urlopen(req, timeout=12) as raw:
                selected = json.loads(json.load(raw)["response"])["notes"]
            valid = [k for k in candidates if k in selected]
            if valid:
                candidates = valid
        except (OSError, ValueError, TypeError, KeyError):
            pass
    return [{"key": k, "url": sources[k], "show": k != primary} for k in candidates[:2]]
