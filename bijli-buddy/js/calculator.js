$("days").value = CONFIG.DAYS; $("tariff").value = CONFIG.TARIFF; $("charges").value = CONFIG.CHARGES;
const bill = () => sum(APPLIANCES, cost) + CONFIG.CHARGES;
function render() {
  const total = sum(APPLIANCES, units), top = ranked()[0];
  // Example saving: every air conditioner and fan runs 1 hour less per day
  const saving = sum(APPLIANCES.filter(a => /air cond|fan/i.test(a.name)), a => cost({...a, hours: Math.min(1, a.hours)}));
  showStats([[(total / CONFIG.DAYS).toFixed(2), "Daily units"], [total.toFixed(1), "Monthly units"], [rupees(bill()), "Estimated bill"],
    [top ? safe(top.name) : "None", "Highest consumer"], [rupees(saving), "Saving with AC and fans 1 hour less"]]);
  $("list").innerHTML = "<table><tr><th>Appliance</th><th>Units</th><th>Cost</th><th>Share</th></tr>" +
    ranked().map(a => `<tr><td>${safe(a.name)}</td><td>${units(a).toFixed(1)}</td><td>${rupees(cost(a))}</td><td>${bar(a)}</td></tr>`).join("") + "</table>";
}
$("form").oninput = () => {
  if (!$("form").checkValidity()) return;
  CONFIG.DAYS = +$("days").value; CONFIG.TARIFF = +$("tariff").value; CONFIG.CHARGES = +$("charges").value;
  store.set("tariff", CONFIG.TARIFF); store.set("calc", {days: CONFIG.DAYS, charges: CONFIG.CHARGES});
  render();
};
$("form").onsubmit = e => {
  e.preventDefault();
  const history = store.get("history", []);
  history.push({date: new Date().toLocaleDateString("en-PK"), units: +sum(APPLIANCES, units).toFixed(1), bill: Math.round(bill())});
  store.set("history", history.slice(-12));
  toast("Calculation saved. See it in Analytics.");
};
render();
