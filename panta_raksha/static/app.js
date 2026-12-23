const $ = (id) => document.getElementById(id);
const { words, catalog, rates, samples, care, refs } = JSON.parse(
  $("data").textContent,
);
Object.assign(words,homeLabels);
const langs = ["en", "te", "hi", "ta", "ml", "kn"];
let lang = localStorage.getItem("farmLanguage") || "en";
if (!langs.includes(lang)) lang = "en";
const t = (k) => words[k][langs.indexOf(lang)];
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const num = (x) =>
  Number(x).toLocaleString(lang + "-IN", { maximumFractionDigits: 2 });
const pct = (x) => num(x * 100) + "%";
const date = (at) =>
  "<time>" + new Date(at * 1000).toLocaleString(lang + "-IN") + "</time>";
const para = (k) => "<p>" + t(k) + "</p>";
const link = (url) =>
  '<a target="_blank" rel="noopener" href="' +
  esc(url) +
  '">' +
  t("source") +
  "</a>";
const button = (key, action) =>
  "<button " + action + ">" + t(key) + "</button>";
let active = "scan",
  file,
  url,
  result,
  loading = false,
  weather,
  locationName = "",
  weatherStatus = "",
  records = [],
  messages = [],
  loaded = false,
  chatBusy = false,
  nonce = 0;
async function request(path, opts = {}) {
  const response = await fetch(path, opts);
  if (!response.ok) throw new Error("request");
  return response.json();
}
const post = (path, body) =>
  request("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
function fill(id, keys, selected) {
  $(id).innerHTML = keys
    .map((k) => '<option value="' + esc(k) + '">' + t(k) + "</option>")
    .join("");
  if (keys.includes(selected)) $(id).value = selected;
}
let currentCrop = "",
  currentDisease = "",
  pending = "";
let thread = sessionStorage.getItem("thread:" + account) || "default";
function setContext(c, d) {
  currentCrop = c || "";
  currentDisease = d && d !== "pick" ? d : "";
  $("context").textContent = [currentCrop, currentDisease]
    .filter(Boolean)
    .map(t)
    .join(" · ");
}
function guidance(c, d, allow = true) {
  if (!d || d === "pick") return para("pick");
  const ref = refs[c]?.[d];
  let html = para(care[d]);
  if (allow && ref)
    html +=
      '<div class="advice"><b>' +
      t("example") +
      " · " +
      t(ref[0]) +
      "</b>" +
      para("label") +
      link(ref[1]) +
      "</div>";
  return html;
}
function guide() {
  const c = $("book").value;
  $("accuracy").textContent = t("accuracy") + " · " + pct(rates[c]);
  $("conditions").innerHTML = catalog[c]
    .map(
      (d) =>
        "<details><summary>" +
        t(d) +
        "</summary>" +
        guidance(c, d) +
        button("chat", 'data-discuss="' + esc(d) + '"') +
        "</details>",
    )
    .join("");
}
function scanCard(d, interactive) {
  const [label, score] = d.scores[0];
  const weak = score < 0.7;
  return (
    (d.lite ? para("offline") : "") +
    "<small>" +
    (d.crop ? t(d.crop) : t("chat")) +
    " · " +
    t("match") +
    "</small><h3>" +
    (weak ? t("review") : t(label)) +
    "</h3>" +
    d.scores
      .slice(0, 3)
      .map(
        ([l, s]) =>
          '<div class="row"><span>' +
          t(l) +
          "</span><b>" +
          pct(s) +
          '</b></div><meter max="1" value="' +
          s +
          '"></meter>',
      )
      .join("") +
    (weak ? para("weak") : guidance(d.crop, label, !d.lite)) +
    para("warning") +
    (interactive
      ? '<div class="actions">' +
        button("chat", 'id="discuss"') +
        button("weather", 'data-page="weather"') +
        "</div>" +
        button("again", 'class="primary" id="again"')
      : "")
  );
}
function scan() {
  $("tools").hidden = !result;
  $("why").disabled = !!result?.lite;
  $("upload").disabled = $("camera").disabled = loading;
  $("diagnose").hidden = !!result;
  $("result").hidden = !result;
  $("run").disabled = !file || loading;
  $("run").textContent = t(loading ? "busy" : "run");
  $("file").disabled = $("crop").disabled = loading;
  if (result) $("result").innerHTML = scanCard(result, true);
  quality();
}
function reset(blob) {
  explanation++;
  $("inspect").hidden = true;
  if (url) URL.revokeObjectURL(url);
  result = null;
  file = blob;
  $("file").value = "";
  $("scanError").textContent = "";
  if (
    blob &&
    (!["image/jpeg", "image/png", "image/webp"].includes(blob.type) ||
      blob.size > 8388608)
  ) {
    file = null;
    $("scanError").textContent = t("bad");
  }
  $("preview").hidden = $("replace").hidden = !file;
  $("hint").hidden = !!file;
  if (file) {
    url = URL.createObjectURL(file);
    $("preview").src = url;
  } else $("preview").removeAttribute("src");
  scan();
}
$("file").onchange = (e) => reset(e.target.files[0]);
$("zone").ondragover = (e) => {
  e.preventDefault();
  $("zone").classList.add("over");
};
$("zone").ondragleave = () => $("zone").classList.remove("over");
$("zone").ondrop = (e) => {
  e.preventDefault();
  $("zone").classList.remove("over");
  if (!loading) reset(e.dataTransfer.files[0]);
};
$("run").onclick = async () => {
  if (!file || loading) return;
  const selected = $("crop").value,
    form = new FormData();
  form.append("photo", file, "leaf");
  form.append("crop", selected);
  loading = true;
  scan();
  try {
    const data = await analyze(form, selected);
    result = data;
    const crop = data.crop;
    setContext(crop, data.scores[0][1] >= 0.7 ? data.scores[0][0] : "pick");
    $("book").value = crop;
    guide();
  } catch (e) {
    $("scanError").textContent = t(
      Object.hasOwn(words, e.message) ? e.message : "bad",
    );
  } finally {
    loading = false;
    scan();
  }
};
function forecastCard(w, historic = false) {
  if (!w) return button("weather", 'data-page="weather"');
  const stale = historic || Date.now() / 1000 - w.at > 3600;
  const metrics = [
    ["temp", "°C"],
    ["wind", "km/h"],
    ["chance", "%"],
    ["rain", "mm"],
  ];
  return (
    date(w.at) +
    (stale ? para("old") : "") +
    '<div class="grid">' +
    metrics
      .map(
        ([k, u]) =>
          "<div><small>" +
          t(k) +
          "</small><b>" +
          num(w[k]) +
          " " +
          u +
          "</b></div>",
      )
      .join("") +
    "</div>" +
    weatherWatch(w) +
    ["spray", "soil"]
      .map(
        (k) =>
          '<div class="advice ' +
          (w[k].length ? "wait" : "go") +
          '"><b>' +
          t(k) +
          " · " +
          t(w[k].length ? "hold" : "check") +
          "</b>" +
          w[k].map(para).join("") +
          "</div>",
      )
      .join("")
  );
}
function showWeather() {
  $("forecast").innerHTML = weatherStatus
    ? para(weatherStatus)
    : weather
      ? "<h3>" + esc(locationName || t("gps")) + "</h3>" + forecastCard(weather)
      : para("gps");
}
async function getForecast(lat, lon, name, token) {
  if (token !== nonce) return;
  $("places").replaceChildren();
  weather = null;
  weatherStatus = "busy";
  showWeather();
  try {
    const w = await post("weather", {
      lat: Math.round(lat * 100) / 100,
      lon: Math.round(lon * 100) / 100,
    });
    if (token !== nonce) return;
    weather = w;
    locationName = name;
    weatherStatus = "";
  } catch {
    if (token === nonce) weatherStatus = "noWeather";
  }
  showWeather();
}
$("gps").onclick = () => {
  const token = ++nonce;
  weather = null;
  weatherStatus = "busy";
  showWeather();
  const fail = () => {
    if (token === nonce) {
      weatherStatus = "noGPS";
      showWeather();
    }
  };
  if (!navigator.geolocation) return fail();
  navigator.geolocation.getCurrentPosition(
    (p) => getForecast(p.coords.latitude, p.coords.longitude, "", token),
    fail,
    { timeout: 12000, maximumAge: 60000 },
  );
};
$("search").onsubmit = async (e) => {
  e.preventDefault();
  const token = ++nonce;
  weather = null;
  $("places").replaceChildren();
  weatherStatus = "busy";
  showWeather();
  try {
    const list = await request(
      "/api/places?" + new URLSearchParams({ q: $("place").value, lang }),
    );
    if (token !== nonce) return;
    if (!list.length) throw Error();
    weatherStatus = "";
    weather = null;
    for (const p of list) {
      const b = document.createElement("button");
      b.textContent = p.name;
      b.onclick = () => getForecast(p.lat, p.lon, p.name, ++nonce);
      $("places").append(b);
    }
    $("forecast").innerHTML = para("city");
  } catch {
    if (token === nonce) {
      weatherStatus = "noWeather";
      showWeather();
    }
  }
};
function answer(d, old = false) {
  let html =
    "<small>" +
    (d.crop ? t(d.crop) : t("chat")) +
    (d.disease ? " · " + t(d.disease) : "") +
    "</small>";
  if (d.reply) html += "<p class=reply>" + esc(d.reply) + "</p>";
  else if (d.topic === "treat")
    html += guidance(d.crop, d.disease) + para("warning");
  else if (d.topic === "timing")
    html +=
      (d.weather ? forecastCard(d.weather, old) : "") +
      para("field") +
      button("weather", 'data-page="weather"');
  else if (d.topic === "feed")
    html +=
      para("fertAdvice") +
      link("https://soilhealth.dac.gov.in/files/FAQ_Final_English.pdf") +
      " " +
      button("weather", 'data-page="weather"');
  else if (d.topic === "water") html += para("irrigate");
  else html += para(d.topic);
  if (d.notes?.length)
    html +=
      "<details><summary>" +
      t("notes") +
      "</summary>" +
      d.notes
        .map((n) => "<p>" + t(n.key) + " " + link(n.url) + "</p>")
        .join("") +
      "</details>";
  return (
    '<div class="bubble me">' +
    esc(d.q) +
    '</div><div class="bubble">' +
    html +
    "</div>"
  );
}
function chat() {
  $("dialog").innerHTML =
    messages
      .map((d) => answer(d, !!d.weather && d.weather.id !== weather?.id))
      .join("") +
    (chatBusy
      ? '<div class="bubble me">' + esc(pending) + "</div>" + para("busy")
      : "");
  $("welcome").hidden = !!messages.length || chatBusy;
  $("fresh").disabled = chatBusy;
  $("ask").querySelector("button").disabled = chatBusy;
  $("dialog").scrollTop = $("dialog").scrollHeight;
}
$("fresh").onclick = () => {
  thread = crypto.randomUUID();
  sessionStorage.setItem("thread:" + account, thread);
  loaded = true;
  messages = [];
  setContext();
  $("question").value = $("chatError").textContent = "";
  chat();
  $("question").focus();
};
$("question").onkeydown = (e) => {
  if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $("ask").requestSubmit();
  }
};
async function ask(q) {
  if (chatBusy || !q.trim()) return;
  pending = q;
  $("question").value = "";
  chatBusy = true;
  chat();
  $("chatError").textContent = "";
  try {
    const d = await post("ask", {
      q,
      lang,
      crop: currentCrop,
      thread,
      weatherId: weather?.id,
      disease: currentDisease,
    });
    messages.push(d);
    setContext(d.crop, d.disease);
  } catch {
    if (!$("question").value) $("question").value = q;
    $("chatError").textContent = t("error");
  } finally {
    chatBusy = false;
    chat();
  }
}
$("ask").onsubmit = (e) => {
  e.preventDefault();
  ask($("question").value);
};
$("book").onchange = guide;
function historyView() {
  dashboard();
  $("log").innerHTML =
    records
      .map(
        (r) =>
          '<article><div class="row"><b>' +
          t(r.kind) +
          "</b>" +
          date(r.at) +
          "</div>" +
          (r.kind === "scan"
            ? scanCard(r.data, false)
            : r.kind === "weather"
              ? forecastCard(r.data, true)
              : r.kind === "area"
                ? t(r.data.crop) + " · " + pct(r.data.fraction)
                : answer(r.data, true)) +
          "</article>",
      )
      .join("") || para("empty");
  $("delete").disabled = !records.length;
}
async function loadHistory() {
  try {
    await syncScans();
    records = [...(await request("/api/history")), ...localScans()].sort(
      (a, b) => b.at - a.at,
    );
    if (!loaded) {
      messages = records
        .filter(
          (r) => r.kind === "chat" && (r.data.thread || "default") === thread,
        )
        .reverse()
        .map((r) => r.data);
      if (messages.length && !currentCrop)
        setContext(messages.at(-1).crop, messages.at(-1).disease);
      loaded = true;
      chat();
    }
    historyView();
  } catch {
    records = localScans();
    historyView();
    $("log").insertAdjacentHTML("afterbegin", para("online"));
  }
}
$("delete").onclick = async () => {
  if (!confirm(t("confirm"))) return;
  try {
    localStorage.removeItem(scanKey);
    await request("/api/history", { method: "DELETE" });
    records = [];
    messages = [];
    weather = null;
    weatherStatus = "";
    locationName = "";
    reset();
    setContext();
    chat();
    showWeather();
    historyView();
  } catch {
    records = [];
    historyView();
    $("log").textContent = t("online");
  }
};
function navigate(page) {
  active = page;
  $("floatChat").hidden = page === "chat";
  $("menu").open = false;
  $("drawer").close();
  for (const el of document.querySelectorAll("main>section"))
    el.hidden = el.id !== page;
  for (const b of document.querySelectorAll("nav button"))
    b.setAttribute("aria-current", b.dataset.page === page);
  if (page === "history" || page === "stats") loadHistory();
  if (page === "chat") {
    chat();
    $("question").focus({ preventScroll: true });
  }
  if (page === "weather") showWeather();
  $("workspace").scrollTop = 0;
  scrollTo(0, 0);
}
document.onclick = async (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  const a = b.dataset;
  if (a.page) navigate(a.page);
  if (a.discuss) {
    setContext($("book").value, a.discuss);
    navigate("chat");
  }
  if (b.id === "again") reset();
  if (b.id === "discuss") {
    setContext(
      result.crop,
      result.scores[0][1] >= 0.7 ? result.scores[0][0] : "pick",
    );
    navigate("chat");
    ask(t("treat"));
  }
};
function translate() {
  document.documentElement.lang = lang;
  if ($("nutrients").childNodes.length) soil();
  $("inspect").hidden = true;
  explanation++;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
  document.title = "PANTA RAKSHA · " + t("scan");
  $("lang").value = lang;
  $("currentLang").textContent = $("lang").selectedOptions[0].textContent;
  for (const el of document.querySelectorAll("[data-t]"))
    el.textContent = t(el.dataset.t);
  for (const [id, k] of [
    ["place", "city"],
    ["question", "ask"],
    ["file", "photo"],
  ]) {
    $(id).placeholder = t(k);
    $(id).setAttribute("aria-label", t(k));
  }
  setContext(currentCrop, currentDisease);
  fill("book", Object.keys(catalog), $("book").value);
  $("scanError").textContent = $("chatError").textContent = "";
  scan();
  guide();
  chat();
  showWeather();
  historyView();
}
$("lang").onchange = () => {
  lang = $("lang").value;
  localStorage.setItem("farmLanguage", lang);
  translate();
};
initPlus();
translate();
navigate("scan");
loadHistory();
setInterval(() => {
  if (weather && active === "weather") showWeather();
}, 60000);
