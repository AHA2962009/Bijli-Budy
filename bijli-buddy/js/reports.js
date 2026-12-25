let token = store.get("reporter", null);
if (!token) { token = Date.now().toString(36) + Math.random().toString(36).slice(2, 12); store.set("reporter", token); }
function render() {
  const ready = db && navigator.onLine;
  $("send").disabled = !ready;
  $("note").textContent = !CONFIG.API_URL ? "Reporting needs the backend. Follow the README to connect it."
    : !navigator.onLine ? "You are offline. Reporting is paused." : loadState === "error" ? "Could not reach the server. Try again later." : loadState === "loading" ? "Loading reports…" : "";
  const chosen = $("where").value || store.get("area", "");
  $("where").innerHTML = (db?.areas || []).map(a => `<option value="${safe(a.AreaID)}">${safe(a.AreaName)}</option>`).join("");
  if (db?.areas.some(a => a.AreaID === chosen || a.AreaName === chosen)) $("where").value = db.areas.find(a => a.AreaID === chosen || a.AreaName === chosen).AreaID;
  const name = id => db.areas.find(a => a.AreaID === id)?.AreaName || id;
  $("list").innerHTML = [...(db?.reports || [])].reverse().map(r => `<li><strong>${safe(name(r.AreaID))}</strong>: community report, ${safe(r.Status)}<br>Started ${safe(r.StartTime)}. ${safe(r.Description)}
    ${r.Status === "Open" ? `<button class="btn" data-id="${safe(r.ReportID)}">Power is back</button>` : ""}</li>`).join("") || "<li>No recent community reports.</li>";
}
async function send(body, done) {
  $("send").disabled = true; $("send").textContent = "Sending…";
  try { await api({...body, token}); toast(done); await loadData(); return true; }
  catch (e) { toast(e.name === "Error" ? e.message : "Could not reach the server."); return false; }
  finally { $("send").textContent = "Report outage"; render(); }
}
$("form").onsubmit = async e => {
  e.preventDefault();
  const ok = await send({action: "submitReport", areaId: $("where").value, start: $("start").value + ":00+05:00", description: $("text").value, resolved: $("state").value === "back"}, "Report submitted.");
  if (ok) $("text").value = "";
};
$("list").onclick = e => { if (e.target.dataset.id) send({action: "resolveReport", id: e.target.dataset.id}, "Marked as resolved."); };
document.addEventListener("data", render);
window.addEventListener("online", render);
window.addEventListener("offline", render);
render();
