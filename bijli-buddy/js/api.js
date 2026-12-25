// Backend connection, cached data and the live schedule status
const DEMO_AREAS = ["Gulshan-e-Iqbal","North Nazimabad","Nazimabad","Federal B Area","Korangi","Malir","Lyari","Saddar","Gulistan-e-Johar","New Karachi","Landhi","Clifton","Orangi Town"];
const dayKey = n => new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Karachi"}).format(Date.now() + n * 864e5);
const clock = d => d.toLocaleTimeString("en-PK", {timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit"});
let db = CONFIG.API_URL ? store.get("cache", null) : null;
let loadState = CONFIG.API_URL ? "loading" : "demo";

async function api(body) {
  const options = {signal: AbortSignal.timeout(20000)};
  // A plain-text POST avoids the CORS preflight that Apps Script cannot answer
  if (body) Object.assign(options, {method: "POST", body: JSON.stringify(body), headers: {"Content-Type": "text/plain;charset=utf-8"}});
  const result = await (await fetch(CONFIG.API_URL, options)).json();
  if (!result.ok) throw new Error(result.error);
  return result.data;
}
async function loadData() {
  if (!CONFIG.API_URL) return;
  try {
    db = {...await api(), savedAt: Date.now()};
    store.set("cache", db);
    loadState = "online";
  } catch { loadState = "error"; }
  document.dispatchEvent(new Event("data"));
}
const areaNames = () => db ? db.areas.map(a => a.AreaName) : CONFIG.API_URL ? [] : DEMO_AREAS;

// Outage slots for an area as real dates (Karachi time)
function getSlots(area) {
  let list = [];
  if (db) {
    const id = db.areas.find(a => a.AreaName === area)?.AreaID;
    list = db.schedules.filter(s => s.AreaID === id && s.Status === "Scheduled");
  } else if (!CONFIG.API_URL) {
    const i = DEMO_AREAS.indexOf(area);
    for (let d = 0; d < 7; d++) [8 + i % 5, 16 + i % 5].forEach(h =>
      list.push({Date: dayKey(d), StartTime: `${h}:00`, EndTime: `${h + 1}:00`, DataSource: "DEMO"}));
  }
  return list.map(s => {
    const at = t => new Date(`${s.Date}T${t.padStart(5, "0")}:00+05:00`);
    const start = at(s.StartTime), end = at(s.EndTime);
    if (end <= start) end.setTime(end.getTime() + 864e5);
    return {...s, date: s.Date, start, end};
  }).filter(s => !isNaN(s.start) && !isNaN(s.end)).sort((a, b) => a.start - b.start);
}

// Drives the status card on the dashboard and schedule pages
function setupStatus(draw) {
  let area = store.get("area", DEMO_AREAS[0]);
  const fill = () => {
    $("areas").innerHTML = areaNames().map(n => `<option value="${safe(n)}">`).join("");
    if (areaNames().length && !areaNames().includes(area)) area = areaNames()[0];
    $("area").value = area;
  };
  function tick() {
    const now = new Date(), slots = getSlots(area);
    const slot = slots.find(s => s.end > now);
    const live = slot && slot.start <= now, today = slot && slot.date === dayKey(0);
    const known = db ? slots.some(s => s.date >= dayKey(0)) : !CONFIG.API_URL;
    $("status").style.setProperty("--state", !known ? "#4d6781" : live ? "#ef4444" : today ? "#ffc107" : "#16a34a");
    $("statusText").textContent = !known ? (loadState === "loading" ? "Loading schedule…" : "Schedule unavailable")
      : live ? "Scheduled outage in progress" : today ? "Outage coming up today" : "No more outages scheduled today";
    $("nextText").textContent = slot ? `${today ? "Today" : slot.date}, ${clock(slot.start)} to ${clock(slot.end)}` : "No upcoming outage is stored for this area.";
    $("countLabel").textContent = live ? "Ends in" : "Next starts in";
    const secs = slot ? Math.max(0, Math.floor(((live ? slot.end : slot.start) - now) / 1000)) : 0;
    $("countdown").textContent = slot ? [secs / 3600, secs / 60 % 60, secs % 60].map(n => String(Math.floor(n)).padStart(2, "0")).join(":") : "--:--:--";
  }
  function info() {
    const slots = getSlots(area), demo = slots.some(s => s.DataSource === "DEMO");
    const updated = slots.map(s => s.LastUpdated || "").sort().pop();
    const saved = db ? new Date(db.savedAt).toLocaleString("en-PK") : "";
    document.querySelector("p.demo").textContent = (demo ? "DEMO schedule, not K-Electric information. " : "Manually maintained schedule, not a live K-Electric feed. ")
      + (updated ? `Last updated ${updated}. ` : "")
      + (!CONFIG.API_URL ? "Using built-in sample data." : !navigator.onLine ? `You are offline. Saved copy from ${saved || "none"}.`
        : loadState === "error" ? `Could not reach the server. ${db ? "Saved copy from " + saved : "No saved copy yet"}.` : loadState === "loading" ? "Loading…" : "");
    draw(area, slots);
  }
  const refresh = () => { fill(); tick(); info(); };
  $("area").onfocus = () => $("area").value = "";
  $("area").onblur = () => $("area").value = area;
  $("area").onchange = () => {
    const match = areaNames().find(n => n.toLowerCase() === $("area").value.trim().toLowerCase());
    if (!match) return toast("Area not found. Pick one from the list.");
    area = match; store.set("area", area); refresh();
  };
  document.addEventListener("data", refresh);
  window.addEventListener("online", loadData);
  window.addEventListener("offline", info);
  refresh();
  let day = dayKey(0);
  setInterval(() => { tick(); if (day !== dayKey(0)) { day = dayKey(0); info(); } }, 1000);
}
const slotItem = s => `<li>${clock(s.start)} to ${clock(s.end)}${s.end <= new Date() ? " (finished)" : ""}${s.DataSource === "DEMO" ? " · demo" : ""}</li>`;
loadData();
setInterval(loadData, 300000);
