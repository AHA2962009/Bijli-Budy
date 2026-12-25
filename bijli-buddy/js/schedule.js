setupStatus((area, slots) => {
  $("week").innerHTML = [0,1,2,3,4,5,6].map(n => {
    const day = slots.filter(s => s.date === dayKey(n));
    const name = n === 0 ? "Today" : n === 1 ? "Tomorrow" : new Date(dayKey(n) + "T12:00:00+05:00").toLocaleDateString("en-PK", {weekday: "long"});
    return `<section class="card"><h2>${name}, ${dayKey(n)}</h2><ul>${day.map(slotItem).join("") || "<li>No outage stored.</li>"}</ul></section>`;
  }).join("");
});
$("reload").onclick = async () => { await loadData(); toast(loadState === "online" ? "Schedule refreshed." : loadState === "demo" ? "Built-in demo data. Connect the backend first." : "Could not refresh."); };
