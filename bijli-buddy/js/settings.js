$("tariff").value = CONFIG.TARIFF;
$("mode").value = document.documentElement.dataset.theme;
$("theme").addEventListener("click", () => $("mode").value = document.documentElement.dataset.theme);
$("form").onsubmit = e => {
  e.preventDefault();
  store.set("tariff", +$("tariff").value);
  store.set("theme", $("mode").value);
  document.documentElement.dataset.theme = $("mode").value;
  toast("Settings saved.");
};
$("clear").onclick = () => {
  if (!confirm("Delete appliances, calculations and settings from this browser?")) return;
  ["appliances","tariff","theme","calc","history","area","cache","reporter"].forEach(k => localStorage.removeItem(k));
  location.reload();
};
