const account = document.body.dataset.account;
const scanKey = "localScans:" + account;
const menu = document.getElementById("menu");
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target) || e.target.closest("[data-page]"))
    menu.open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu.open) {
    menu.open = false;
    menu.querySelector("summary").focus();
  }
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
const nativeFetch = window.fetch.bind(window);
window.fetch = async (path, opts = {}) => {
  if (typeof path !== "string" || !/^\/(api\/|predict|explain)/.test(path))
    return nativeFetch(path, opts);
  const response = await nativeFetch(path, {
    ...opts,
    headers: { ...opts.headers, "X-Account": account },
  });
  if (response.status === 401) location.replace("/login");
  return response;
};
document.getElementById("logout").onsubmit = () => {
  localStorage.setItem("farmLogout", Date.now());
  window.speechSynthesis?.cancel();
};
window.addEventListener("storage", (e) => {
  if (e.key === "farmLogout") location.replace("/login");
});

// Estimate exposure and high-frequency detail on a small copy, on device.
function quality() {
  const img = $("preview");
  let checks = [];
  if (file && img.complete && img.naturalWidth) {
    const canvas = document.createElement("canvas");
    const n = (canvas.width = canvas.height = 192);
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, n, n);
    const rgba = ctx.getImageData(0, 0, n, n).data;
    const luma = new Float32Array(n * n);
    let sum = 0,
      edges = 0;
    for (let i = 0; i < luma.length; i++) {
      sum += luma[i] =
        rgba[i * 4] * 0.299 + rgba[i * 4 + 1] * 0.587 + rgba[i * 4 + 2] * 0.114;
      if (i >= n && i % n)
        edges += Math.abs(2 * luma[i] - luma[i - 1] - luma[i - n]);
    }
    const mean = sum / luma.length;
    checks = [
      mean > 45 && mean < 230,
      edges / luma.length > 6,
      Math.min(img.naturalWidth, img.naturalHeight) >= 224,
    ];
  }
  ["light", "detail", "sizeCheck"].forEach((id, i) => {
    $(id).textContent = checks.length
      ? t(checks[i] ? "okPhoto" : "retake")
      : "—";
    $(id).classList.toggle("weak", checks[i] === false);
  });
}
document.getElementById("preview").onload = quality;
