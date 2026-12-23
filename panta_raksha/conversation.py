"""Optional local Ollama conversation. Keep reviewed replies for treatment and weather."""
import json
import os
from urllib.request import Request, urlopen
from . import store, advisor


def respond(answer, lang):
    model = os.getenv("PANTA_CHAT_MODEL")
    if not model or answer["topic"] in ("label", "timing", "treat", "feed"):
        return
    lang = lang if lang in advisor.LANGS else "en"
    def translated(item):
        key = item["topic"]
        if key == "treat" and item.get("disease"):
            key = advisor.care(item["disease"])
        key = {"feed":"fertAdvice","water":"irrigate","timing":"field"}.get(key,key)
        return item.get("reply") or advisor.words[key][advisor.LANGS.index(lang)]

    context = [r["data"] for r in store.history("chat")
               if r["data"].get("thread") == answer["thread"]][:5]
    prompt = (
        "You are Panta Raksha, a friendly farming assistant. Answer briefly in "
        + dict(en="English",te="Telugu",hi="Hindi",ml="Malayalam",kn="Kannada",ta="Tamil")[lang]
        + ". Respond directly without intake forms. Stay on agriculture. Never provide "
        "chemical recommendations or doses. Do not claim live weather or certainty of diagnosis. "
        "Direct treatment decisions to a local agriculture officer. Crop and condition context: "
        + answer["crop"] + " " + answer["disease"] + ". Reference: " + translated(answer)
    )
    messages = [dict(role="system",content=prompt)]
    for item in reversed(context):
        messages.extend([dict(role="user",content=item["q"]),
                         dict(role="assistant",content=translated(item))])
    messages.append(dict(role="user",content=answer["q"]))
    data = dict(model=model, messages=messages, stream=False, options=dict(num_predict=300))
    req = Request("http://127.0.0.1:11434/api/chat",json.dumps(data).encode(),
                  headers={"Content-Type":"application/json"})
    try:
        with urlopen(req, timeout=30) as response:
            text = json.load(response)["message"]["content"]
            if isinstance(text,str) and text.strip():
                answer["reply"] = text.strip()[:3000]
    except (OSError,ValueError,KeyError,TypeError):
        pass
