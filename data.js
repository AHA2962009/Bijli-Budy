// Appliance data and calculations shared by all pages
const APPLIANCES = store.get("appliances", [
  {name:"Air conditioner",watts:1500,qty:1,hours:6},
  {name:"Ceiling fan",watts:75,qty:4,hours:14},
  {name:"Refrigerator",watts:150,qty:1,hours:10},
  {name:"LED bulb",watts:12,qty:8,hours:6},
  {name:"Television",watts:100,qty:1,hours:5},
  {name:"Water pump",watts:750,qty:1,hours:1}
]);
const units = a => a.watts * a.qty * a.hours * CONFIG.DAYS / 1000;
const cost = a => units(a) * CONFIG.TARIFF;
const sum = (list, fn) => list.reduce((t, x) => t + fn(x), 0);
const rupees = n => "Rs " + Math.round(n).toLocaleString("en-PK");
// Makes typed names safe to show inside HTML
const safe = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const showStats = rows => $("stats").innerHTML = rows.map(([v, l]) => `<div><strong>${v}</strong><span>${l}</span></div>`).join("");
const ranked = () => [...APPLIANCES].sort((a, b) => units(b) - units(a));
const bar = a => `<progress max="${sum(APPLIANCES, units) || 1}" value="${units(a)}" aria-label="Share of total"></progress>`;
