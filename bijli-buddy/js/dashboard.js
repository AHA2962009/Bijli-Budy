// Monthly totals. Savings = use the AC and fans 1 hour less each day.
const total = APPLIANCES.reduce((sum, a) => sum + units(a), 0);
const saved = APPLIANCES.filter(a => /air cond|fan/i.test(a.name))
  .reduce((sum, a) => sum + units({...a, hours: Math.min(1, a.hours)}), 0);
$("stats").innerHTML = [
  [total.toFixed(0) + " units", "Estimated monthly use"],
  [rupees(total * CONFIG.TARIFF + CONFIG.CHARGES), `Estimated bill at Rs ${CONFIG.TARIFF}/unit, no taxes or slabs`],
  [rupees(saved * CONFIG.TARIFF), "Possible saving: AC and fans 1 hour less daily"],
  [APPLIANCES.reduce((n, a) => n + a.qty, 0), "Appliances registered"]
].map(([value, label]) => `<div><strong>${value}</strong><span>${label}</span></div>`).join("");

setupStatus((area, slots) => {
  $("today").innerHTML = slots.filter(s => s.date === dayKey(0)).map(slotItem).join("") || "<li>None stored.</li>";
});

[["Check schedule"],["Calculate bill","calculator.html"],["Add appliance","appliances.html"],["Scan bill",4],["Ask AI",4]].forEach(([label, to]) => {
  const button = document.createElement("button");
  button.className = "btn";
  button.textContent = label;
  button.onclick = () => {
    if (typeof to === "string") location.href = to;
    else if (to) toast(`${label} arrives in Phase ${to}.`);
    else $("status").scrollIntoView({behavior:"smooth"});
  };
  $("actions").append(button);
});

if (window.Chart) {
  new Chart($("bar"), {
    type: "bar",
    data: {labels: APPLIANCES.map(a => a.name), datasets: [{label: "Units per month", data: APPLIANCES.map(units), backgroundColor: "#00aeef"}]},
    options: {indexAxis: "y", maintainAspectRatio: false, plugins: {legend: {display: false}}}
  });
} else {
  $("bar").parentElement.textContent = "Chart could not load. Check your internet connection.";
}
