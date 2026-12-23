// Loaded before app.js. These functions use its shared translated UI state.
let liteModel,
  points = [],
  contour,
  marked,
  baseImage,
  brush = 1,
  drawing = false,
  fraction = 0,
  explanation = 0;
const litePath = "/static/lite/";
async function startLite() {
  if (!window.ort) throw Error("online");
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = litePath;
  const [session, weights, labels] = await Promise.all([
    ort.InferenceSession.create("/mobile.onnx", {
      executionProviders: ["wasm"],
    }),
    fetch(litePath + "weights.bin")
      .then((r) => r.arrayBuffer())
      .then((b) => new Float32Array(b)),
    fetch(litePath + "labels.json").then((r) => r.json()),
  ]);
  return { session, weights, labels };
}
async function offlineScan(selected) {
  const img = $("preview");
  await img.decode();
  if (
    Math.min(img.naturalWidth, img.naturalHeight) < 96 ||
    img.naturalHeight * img.naturalWidth > 25000000
  )
    throw Error("bad");
  const c = document.createElement("canvas");
  c.width = c.height = 224;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0, 224, 224);
  const n = 224 * 224,
    p = ctx.getImageData(0, 0, 224, 224).data,
    x = new Float32Array(n * 3),
    gray = new Float32Array(n);
  let color = 0,
    lap = 0,
    sum = 0,
    sq = 0;
  for (let i = 0; i < n; i++) {
    const rgb = [p[4 * i], p[4 * i + 1], p[4 * i + 2]];
    if (Math.max(...rgb) - Math.min(...rgb) > 18) color++;
    for (let j = 0; j < 3; j++)
      x[j * n + i] =
        (rgb[j] / 255 - [0.485, 0.456, 0.406][j]) / [0.229, 0.224, 0.225][j];
    gray[i] = (rgb[0] + rgb[1] + rgb[2]) / 3;
    sum += gray[i];
    sq += gray[i] ** 2;
  }
  for (let i = 225; i < n - 225; i++)
    if (i % 224 && i % 224 !== 223)
      lap +=
        (4 * gray[i] -
          gray[i - 1] -
          gray[i + 1] -
          gray[i - 224] -
          gray[i + 224]) **
        2;
  if (lap / n < 9 || sq / n - (sum / n) ** 2 < 49) throw Error("blur");
  if (color / n < 0.025) throw Error("unsupported");
  liteModel ??= startLite().catch((e) => {
    liteModel = null;
    throw Error("online");
  });
  const { session, weights, labels } = await liteModel;
  const out = await session.run({
    data: new ort.Tensor("float32", x, [1, 3, 224, 224]),
  });
  const v = out[session.outputNames[0]].data,
    norm = Math.sqrt(v.reduce((a, b) => a + b * b, 0)) || 1;
  function classify(key) {
    const head = labels[key];
    let scores = head.labels
      .map((label, i) => {
        const offset = (head.start + i) * 1281;
        let score = weights[offset + 1280];
        for (let j = 0; j < 1280; j++)
          score += (weights[offset + j] * v[j]) / norm;
        return [label, score];
      })
      .sort((a, b) => b[1] - a[1]);
    const values = scores.map((r) => Math.exp(r[1] - scores[0][1])),
      total = values.reduce((a, b) => a + b);
    return scores.map(([l], i) => [l, values[i] / total]);
  }
  const [name, prob] = classify("auto")[0];
  if (name === "other" || prob < 0.45) throw Error("unsupported");
  if (selected === "auto" && prob < 0.7) throw Error("unsure");
  if (selected !== "auto" && selected !== name && prob > 0.9)
    throw Error("mismatch");
  const crop = selected === "auto" ? name : selected;
  const d = {
    crop,
    scores: classify(crop),
    lite: true,
    uid: crypto.randomUUID(),
  };
  localStorage.setItem(
    scanKey,
    JSON.stringify(
      [
        { at: Math.floor(Date.now() / 1000), kind: "scan", data: d },
        ...localScans(),
      ].slice(0, 100),
    ),
  );
  return d;
}
function localScans() {
  return JSON.parse(localStorage.getItem(scanKey) || "[]");
}
async function syncScans() {
  const pending = localScans();
  if (!pending.length) return;
  await post("sync", pending);
  const done = new Set(pending.map((x) => x.data.uid));
  localStorage.setItem(
    scanKey,
    JSON.stringify(localScans().filter((x) => !done.has(x.data.uid))),
  );
}
async function analyze(form, selected) {
  let res;
  try {
    res = await fetch("/predict", { method: "POST", body: form });
  } catch {
    return offlineScan(selected);
  }
  const body = await res.json();
  if (!res.ok) throw Error(body.error);
  return body;
}
function weatherWatch(w) {
  if (!w.watch || !Object.keys(w.watch).length) return "";
  return (
    "<details><summary>" +
    t("watch") +
    "</summary>" +
    para("watchNote") +
    [
      [
        "rice",
        "Leaf blast",
        "https://agritech.tnau.ac.in/pdf/ifpri%20merfs/Final%20English%20Manual.pdf#page=45",
      ],
      [
        "potato",
        "Late blight",
        "https://agritech.tnau.ac.in/crop_protection/crop_prot_crop%20diseases_veg_potato_1.html",
      ],
    ]
      .map(
        ([k, d, u]) =>
          "<p>" +
          t(k) +
          " · " +
          t(d) +
          " · <b>" +
          num(w.watch[k]) +
          " / 24</b> " +
          link(u) +
          "</p>",
      )
      .join("") +
    "</details>"
  );
}
function soil() {
  const area = $("land").valueAsNumber;
  $("nutrients").innerHTML =
    "<h3>" +
    t("totals") +
    "</h3>" +
    ["n", "p", "k"]
      .map(
        (k, i) =>
          '<div class="row">' +
          ["N", "P₂O₅", "K₂O"][i] +
          "<b>" +
          num(area * $(k).valueAsNumber) +
          " kg</b></div>",
      )
      .join("");
  const ph = $("ph").valueAsNumber;
  if (Number.isFinite(ph))
    $("nutrients").innerHTML +=
      "<p>pH " +
      num(ph) +
      " · " +
      t(ph < 7 ? "acid" : ph > 7 ? "alkali" : "neutral") +
      "</p>";
  if ($("carbon").value)
    $("nutrients").innerHTML +=
      "<p>" + t("carbon") + " · " + num($("carbon").valueAsNumber) + "</p>";
}
function drawImage() {
  const c = $("view"),
    img = $("preview");
  const ratio = Math.min(500 / img.naturalWidth, 500 / img.naturalHeight);
  c.width = Math.max(1, Math.round(img.naturalWidth * ratio));
  c.height = Math.max(1, Math.round(img.naturalHeight * ratio));
  const context = c.getContext("2d", { willReadFrequently: true });
  context.drawImage(img, 0, 0, c.width, c.height);
  return context;
}
function startArea() {
  explanation++;
  $("inspect").hidden = $("paint").hidden = false;
  $("help").textContent = t("mark");
  const c = $("view"),
    ctx = drawImage();
  baseImage = ctx.getImageData(0, 0, c.width, c.height);
  points = [];
  contour = null;
  marked = null;
  drawing = false;
  brush = 1;
  $("reading").textContent = "";
  for (const k of ["commit", "mark", "erase", "join"]) $(k).disabled = true;
}
function paint() {
  const c = $("view"),
    ctx = c.getContext("2d");
  if (!contour) {
    ctx.putImageData(baseImage, 0, 0);
    ctx.strokeStyle = "#ffe657";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (const [x, y] of points) {
      ctx.lineTo(x, y);
      ctx.fillStyle = "#ffe657";
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
    ctx.stroke();
    $("join").disabled = points.length < 3;
    return;
  }
  const displayed = new ImageData(
    new Uint8ClampedArray(baseImage.data),
    c.width,
    c.height,
  );
  let count = 0,
    total = 0;
  for (let i = 0; i < marked.length; i++) {
    if (!contour[i]) {
      for (let k = 0; k < 3; k++) displayed.data[4 * i + k] *= 0.35;
      continue;
    }
    total++;
    if (marked[i]) {
      count++;
      [255, 148, 2].forEach(
        (value, k) =>
          (displayed.data[4 * i + k] =
            0.68 * value + 0.32 * baseImage.data[4 * i + k]),
      );
    }
  }
  fraction = count / total;
  ctx.putImageData(displayed, 0, 0);
  $("reading").textContent = pct(fraction);
  $("commit").disabled = false;
  $("commit").textContent = t("save");
  $("mark").disabled = brush === 1;
  $("erase").disabled = brush === 0;
}
function enclose() {
  const c = $("view"),
    ctx = c.getContext("2d");
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  const p = ctx.getImageData(0, 0, c.width, c.height).data;
  contour = new Uint8Array(c.width * c.height);
  marked = new Uint8Array(contour.length);
  for (let i = 0; i < marked.length; i++) {
    contour[i] = Number(p[i * 4 + 3] > 127);
    const [r, g, b] = baseImage.data.subarray(i * 4, i * 4 + 3);
    marked[i] = Number(r > g * 0.94 && r > b * 1.18 && r > 40);
  }
  if (contour.reduce((a, b) => a + b, 0) < 100) {
    startArea();
    return;
  }
  $("join").disabled = true;
  paint();
}
function point(e) {
  const c = $("view"),
    b = c.getBoundingClientRect();
  const x = Math.round(((e.clientX - b.left) * c.width) / b.width),
    y = Math.round(((e.clientY - b.top) * c.height) / b.height);
  if (!contour) points.push([x, y]);
  else
    for (let j = -10; j <= 10; j++)
      for (let i = -10; i <= 10; i++) {
        if (
          i * i + j * j <= 100 &&
          x + i >= 0 &&
          x + i < c.width &&
          y + j >= 0 &&
          y + j < c.height
        )
          marked[(y + j) * c.width + x + i] = brush;
      }
  paint();
}
async function explain() {
  const token = ++explanation;
  $("inspect").hidden = false;
  $("paint").hidden = true;
  $("help").textContent = t("busy");
  drawImage();
  const body = new FormData();
  body.append("photo", file, "leaf");
  body.append("crop", result.crop);
  try {
    const { grid } = await request("/explain", { method: "POST", body });
    if (token !== explanation) return;
    const ctx = drawImage(),
      c = $("view"),
      max = Math.max(0.00001, ...grid);
    grid.forEach((z, i) => {
      ctx.fillStyle = "rgba(255,155,0," + (0.77 * Math.max(0, z)) / max + ")";
      ctx.fillRect(
        ((i % 5) * c.width) / 5,
        (Math.floor(i / 5) * c.height) / 5,
        c.width / 5,
        c.height / 5,
      );
    });
    $("help").textContent = t("heat");
  } catch {
    if (token === explanation) $("help").textContent = t("online");
  }
}
function initPlus() {
  window.addEventListener("online", loadHistory);
  if ("caches" in window)
    caches.match("/mobile.onnx").then((x) => {
      if (x) $("prepare").textContent = t("ready");
    });
  $("camera").onclick = () => $("capture").click();
  $("capture").onchange = (e) => {
    if (e.target.files[0]) reset(e.target.files[0]);
    e.target.value = "";
  };
  $("soilcalc").onsubmit = (e) => {
    e.preventDefault();
    soil();
  };
  $("soilcalc").oninput = () => $("nutrients").replaceChildren();
  $("why").onclick = explain;
  $("clear").onclick = $("measure").onclick = startArea;
  $("join").onclick = enclose;
  $("mark").onclick = () => {
    brush = 1;
    paint();
  };
  $("erase").onclick = () => {
    brush = 0;
    paint();
  };
  $("view").onpointerdown = (e) => {
    if ($("paint").hidden) return;
    e.target.setPointerCapture(e.pointerId);
    drawing = !!contour;
    point(e);
  };
  $("view").onpointermove = (e) => {
    if (drawing) point(e);
  };
  $("view").onlostpointercapture = () => (drawing = false);
  $("commit").onclick = async () => {
    try {
      await post("measure", { crop: result.crop, fraction });
      $("commit").disabled = true;
      $("commit").textContent = t("saved");
    } catch {
      $("help").textContent = t("online");
    }
  };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition;
  $("mic").onclick = () => {
    if (!SR) {
      $("chatError").textContent = t("voiceFail");
      return;
    }
    if (recognition) {
      recognition.stop();
      return;
    }
    try {
      recognition = new SR();
      recognition.lang = lang + "-IN";
      recognition.onresult = (e) =>
        ($("question").value = e.results[0][0].transcript.slice(0, 400));
      recognition.onerror = () => ($("chatError").textContent = t("voiceFail"));
      recognition.onend = () => {
        recognition = null;
        $("mic").textContent = t("voice");
      };
      recognition.start();
      $("mic").textContent = t("stop");
      $("chatError").textContent = "";
    } catch {
      recognition = null;
      $("chatError").textContent = t("voiceFail");
    }
  };
  $("speak").onclick = () => {
    const msg = $("dialog").querySelector(".bubble:last-child");
    if (!window.speechSynthesis || !msg) {
      $("chatError").textContent = t("voiceFail");
      return;
    }
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
      $("speak").textContent = t("read");
      return;
    }
    const u = new SpeechSynthesisUtterance(msg.innerText);
    u.lang = lang + "-IN";
    u.onend = () => ($("speak").textContent = t("read"));
    u.onerror = () => {
      u.onend();
      $("chatError").textContent = t("voiceFail");
    };
    $("speak").textContent = t("stop");
    speechSynthesis.speak(u);
  };
  $("prepare").onclick = async () => {
    try {
      $("prepare").textContent = t("busy");
      if (!navigator.serviceWorker) throw Error();
      await navigator.serviceWorker.register("/sw.js");
      const r = await navigator.serviceWorker.ready;
      const channel = new MessageChannel();
      channel.port1.onmessage = (e) => {
        $("prepare").textContent = t(e.data ? "ready" : "error");
      };
      r.active.postMessage(
        {
          type: "save",
          samples: Object.values(samples).map((x) => "/static/samples/" + x),
        },
        [channel.port2],
      );
    } catch {
      $("prepare").textContent = t("error");
    }
  };
}
