const TIPS = [[/air cond/i,"Set 26°C and switch off when the room is empty."],[/fan/i,"Switch fans off in empty rooms."],
  [/bulb|light/i,"Switch off unused lights."],[/computer|laptop/i,"Use sleep mode and shut down overnight."],[/fridge|refrig/i,"Keep it on; check the door seal and leave space behind it."]];
let plan = APPLIANCES.map(a => ({...a}));
function totals() {
  const before = sum(APPLIANCES, units), after = sum(plan, units);
  const saved = (before - after) * CONFIG.TARIFF;
  showStats([[`${before.toFixed(1)} → ${after.toFixed(1)}`, "Monthly units, before and after"],
    [`${rupees(before * CONFIG.TARIFF + CONFIG.CHARGES)} → ${rupees(after * CONFIG.TARIFF + CONFIG.CHARGES)}`, "Monthly bill, before and after"],
    [rupees(saved), "Monthly saving"], [rupees(saved * 12), "Yearly saving"]]);
  plan.forEach((a, i) => $("out" + i).textContent = `${a.hours} h (now ${APPLIANCES[i].hours} h). Saves ${(units(APPLIANCES[i]) - units(a)).toFixed(1)} units, ${rupees(cost(APPLIANCES[i]) - cost(a))}`);
}
function render() {
  $("sliders").innerHTML = plan.map((a, i) => {
    const tip = TIPS.find(t => t[0].test(a.name))?.[1] || "Use it only when needed.";
    const oneHour = cost({...a, hours: Math.min(1, a.hours)});
    return `<div class="slide"><label for="s${i}">${safe(a.name)}: ${units(a).toFixed(1)} units a month</label>
    <p class="demo">${tip}${/fridge|refrig/i.test(a.name) ? "" : ` 1 hour less a day saves ${rupees(oneHour)} a month.`}</p>
    <input type="range" id="s${i}" data-i="${i}" min="0" max="24" step="0.1" value="${a.hours}"><output id="out${i}"></output></div>`;
  }).join("") || "<p>Add appliances first.</p>";
  totals();
}
$("sliders").oninput = e => { plan[e.target.dataset.i].hours = +e.target.value; totals(); };
$("reset").onclick = () => { plan = APPLIANCES.map(a => ({...a})); render(); };
render();
