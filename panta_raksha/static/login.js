const byId = (id) => document.getElementById(id);
const labels = JSON.parse(byId("words").textContent);
const language = byId("lang");
language.value = localStorage.getItem("farmLanguage") || "en";
if (!language.value) language.value = "en";
const word = (key) => labels[key][language.selectedIndex];
let register = false;
function render() {
  document.documentElement.lang = language.value;
  document
    .querySelectorAll("[data-t]")
    .forEach((el) => (el.textContent = word(el.dataset.t)));
  byId("heading").textContent = byId("enter").textContent = word(
    register ? "signup" : "login",
  );
  byId("signin").setAttribute("aria-pressed", !register);
  byId("signup").setAttribute("aria-pressed", register);
  byId("password").autocomplete = register
    ? "new-password"
    : "current-password";
  byId("feedback").textContent = "";
}
language.onchange = () => {
  localStorage.setItem("farmLanguage", language.value);
  render();
};
byId("signin").onclick = () => {
  register = false;
  render();
};
byId("signup").onclick = () => {
  register = true;
  render();
};
byId("credentials").onsubmit = async (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  data.set("mode", register ? "register" : "login");
  byId("enter").disabled = true;
  try {
    const res = await fetch("/login", { method: "POST", body: data });
    if (res.ok) return location.replace("/");
    byId("feedback").textContent = word((await res.json()).error);
  } catch {
    byId("feedback").textContent = word("error");
  } finally {
    byId("enter").disabled = false;
  }
};
render();
