const total = sum(APPLIANCES, units);
showStats([[(total / CONFIG.DAYS).toFixed(2), "Estimated daily units"], [total.toFixed(1), "Estimated monthly units"], [rupees(sum(APPLIANCES, cost)), "Energy cost, before extra charges"]]);
$("top").innerHTML = ranked().slice(0, 3).map((a, i) => `<p>${i + 1}. ${safe(a.name)}: ${units(a).toFixed(1)} units</p>${bar(a)}`).join("") || "<p>Add appliances to see your top consumers.</p>";
const colours = ["#00aeef","#2683c1","#0b2a4a","#70ccdd","#ffc107","#16a34a","#ef4444"];
const labels = APPLIANCES.map(a => a.name);
function draw(id, type, names, data, label) {
  if (!window.Chart) return $(id).parentElement.textContent = "Chart could not load. Check your internet connection.";
  new Chart($(id), {type, data: {labels: names, datasets: [{label, data, backgroundColor: type === "doughnut" ? colours : "#00aeef"}]},
    options: {maintainAspectRatio: false, plugins: {legend: {display: type === "doughnut", position: "bottom"}}}});
}
draw("cost", "bar", labels, APPLIANCES.map(cost), "Rs per month");
draw("share", "doughnut", labels, APPLIANCES.map(units), "Units");
const history = store.get("history", []);
if (history.length) draw("history", "bar", history.map(h => h.date), history.map(h => h.units), "Units");
else $("history").parentElement.textContent = "No saved calculations yet. Save one in the Bill calculator.";
