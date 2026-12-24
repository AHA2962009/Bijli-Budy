const PRESETS = [["🌀","Ceiling fan",75],["🌬️","Pedestal fan",60],["💡","LED bulb",12],["🧊","Refrigerator",150],["❄️","Air conditioner",1500],
  ["📺","Television",100],["🖥️","Desktop computer",200],["💻","Laptop",65],["🧺","Washing machine",500],["🚰","Water pump",750],
  ["🍲","Microwave",1200],["👕","Iron",1000],["🔌","Mobile charger",10],["⚙️","Other custom appliance",100]];
// Presets from the Google Sheet replace the built-in list when available
const cached = CONFIG.API_URL && store.get("cache", null)?.presets;
if (cached?.length) PRESETS.splice(0, PRESETS.length, ...cached.map(p => [safe(p.Icon), safe(p.ApplianceName), Number(p.DefaultWattage)]));
let editing = -1;
const icon = a => a.icon || PRESETS.find(p => p[1] === a.name)?.[0] || "⚙️";
$("preset").innerHTML = PRESETS.map((p, i) => `<option value="${i}">${p[0]} ${p[1]}</option>`).join("");
function usePreset() {
  const [, name, watts] = PRESETS[$("preset").value];
  $("name").value = name; $("watts").value = watts;
}
function clearForm() {
  editing = -1; $("form").reset(); usePreset(); $("qty").value = 1; $("hours").value = 1;
  $("formTitle").textContent = $("save").textContent = "Add appliance";
}
function render() {
  $("list").innerHTML = APPLIANCES.length ? "<table><tr><th>Appliance</th><th>Use</th><th>Units/month</th><th>Cost/month</th><th>Actions</th></tr>" +
    APPLIANCES.map((a, i) => `<tr><td>${icon(a)} ${safe(a.name)}</td><td>${a.qty} × ${a.watts} W, ${a.hours} h</td><td>${units(a).toFixed(1)}</td><td>${rupees(cost(a))}</td>
    <td><button class="btn" data-edit="${i}">Edit</button> <button class="btn" data-del="${i}">Delete</button></td></tr>`).join("") + "</table>"
    : "<p>No appliances yet. Add your first one using the form.</p>";
}
$("preset").onchange = usePreset;
$("cancel").onclick = clearForm;
$("form").onsubmit = e => {
  e.preventDefault();
  const name = $("name").value.trim();
  if (!name) return toast("Enter an appliance name.");
  const item = {name, icon: PRESETS[$("preset").value][0], watts: +$("watts").value, qty: +$("qty").value, hours: +$("hours").value};
  if (editing < 0) APPLIANCES.push(item); else APPLIANCES[editing] = item;
  store.set("appliances", APPLIANCES);
  toast(editing < 0 ? "Appliance added." : "Appliance updated.");
  clearForm(); render();
};
$("list").onclick = e => {
  const {edit, del} = e.target.dataset;
  if (edit !== undefined) {
    const a = APPLIANCES[edit]; editing = +edit;
    const p = PRESETS.findIndex(x => x[0] === icon(a));
    $("preset").value = p < 0 ? PRESETS.length - 1 : p;
    for (const key of ["name","watts","qty","hours"]) $(key).value = a[key];
    $("formTitle").textContent = $("save").textContent = "Save changes";
    $("form").scrollIntoView();
  }
  if (del !== undefined && confirm(`Delete ${APPLIANCES[del].name}?`)) {
    APPLIANCES.splice(del, 1); store.set("appliances", APPLIANCES);
    clearForm(); render(); toast("Appliance deleted.");
  }
};
clearForm(); render();
