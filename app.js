// Shared layout: navigation, theme, messages. Future pages reuse this file.
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
};
const $ = id => document.getElementById(id);

let toastTimer;
function toast(message) {
  $("toast").textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").textContent = "", 3000);
}

const brand = '<div class="brand"><img src="logo.png" alt="">Bijli Buddy</div>';
// [label, file] for working pages, [label, phase number] for later ones
const NAV = [["Dashboard","index.html"],["Schedule","schedule.html"],["Bill calculator","calculator.html"],["Appliances","appliances.html"],
  ["Analytics","analytics.html"],["Saving tips","savings.html"],["AI chat",4],["Bill scanner",4],["Reports","reports.html"],["Admin",4],["Settings","settings.html"]];
const here = location.pathname.split("/").pop() || "index.html";
$("sidebar").innerHTML = brand + NAV.map(([name, to]) => typeof to === "number"
  ? `<span class="soon">${name}<small>Phase ${to}</small></span>`
  : `<a href="${to}"${to === here ? ' aria-current="page"' : ""}>${name}</a>`).join("");
// Saved settings override the defaults in config.js
CONFIG.TARIFF = store.get("tariff", (CONFIG.API_URL && store.get("cache", null)?.tariff) || CONFIG.TARIFF);
const calc = store.get("calc", {});
CONFIG.DAYS = calc.days ?? CONFIG.DAYS;
CONFIG.CHARGES = calc.charges ?? 0;
$("navbar").innerHTML = '<button class="btn" id="menu" aria-expanded="false">Menu</button>' + brand +
  '<button class="btn" id="theme">Change theme</button>';

$("menu").onclick = () => $("menu").setAttribute("aria-expanded", $("sidebar").classList.toggle("open"));
// Tapping outside the menu closes it on phones
document.querySelector("main").onclick = () => $("sidebar").classList.remove("open");

document.documentElement.dataset.theme = store.get("theme", "light");
$("theme").onclick = () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  store.set("theme", next);
};
$("ai").onclick = () => toast("Bijli Buddy AI arrives in Phase 4.");
window.addEventListener("load", () => $("loader").classList.add("done"));
window.addEventListener("offline", () => toast("You are offline. Saved data still works."));
