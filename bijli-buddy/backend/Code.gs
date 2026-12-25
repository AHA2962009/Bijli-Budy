// Web API. Admin changes are made directly in the Sheet, so there is no public admin action.
function json(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() {
  try {
    const cache = CacheService.getScriptCache();
    let data = cache.get("data");
    if (!data) {
      data = JSON.stringify(publicData());
      try { cache.put("data", data, 60); } catch (e) {}
    }
    return json({ok: true, data: JSON.parse(data)});
  } catch (e) {
    console.error(e);
    return json({ok: false, error: "Database could not be read. Check the setup."});
  }
}
function publicData() {
  const from = stamp(new Date(Date.now() - 864e5), "yyyy-MM-dd");
  const to = stamp(new Date(Date.now() + 7 * 864e5), "yyyy-MM-dd");
  const tariffs = rows("Tariffs").filter(t => t.EffectiveDate <= stamp(new Date(), "yyyy-MM-dd")).sort((a, b) => a.EffectiveDate.localeCompare(b.EffectiveDate));
  return {
    areas: rows("Areas").filter(a => a.Active === "Yes"),
    schedules: rows("Schedules").filter(s => s.Date >= from && s.Date <= to),
    presets: rows("Appliances"),
    tariff: tariffs.length ? Number(tariffs[tariffs.length - 1].Rate) : null,
    settings: rows("Settings"),
    // Tokens are never sent to visitors
    reports: rows("OutageReports").filter(r => r.CreatedAt >= from && r.Status !== "Removed").map(({Token, ...r}) => r).slice(-50)
  };
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (e.postData.contents.length > 2000) throw new Error("Request is too large.");
    const req = JSON.parse(e.postData.contents);
    lock.waitLock(10000);
    if (req.action === "submitReport") submitReport(req);
    else if (req.action === "resolveReport") resolveReport(req);
    else throw new Error("Unknown action.");
    CacheService.getScriptCache().remove("data");
    return json({ok: true});
  } catch (err) {
    return json({ok: false, error: err.message});
  } finally {
    lock.releaseLock();
  }
}
function submitReport(req) {
  const start = new Date(req.start), age = Date.now() - start.getTime();
  const note = String(req.description || "").trim().replace(/^[=+\-@]+/, "");
  if (!rows("Areas").some(a => a.AreaID === req.areaId && a.Active === "Yes")) throw new Error("Choose a valid area.");
  if (!(age >= -300000 && age <= 864e5)) throw new Error("Start time must be within the last 24 hours.");
  if (note.length > 200) throw new Error("Keep the description under 200 characters.");
  if (!/^[\w-]{10,50}$/.test(req.token)) throw new Error("Invalid request.");
  if (rows("OutageReports").some(r => r.AreaID === req.areaId && r.Status === "Open" && Math.abs(new Date(r.StartTime.replace(" ", "T") + ":00+05:00") - start) < 36e5))
    throw new Error("This outage is already reported.");
  // Public limit: 30 reports per hour in total
  const cache = CacheService.getScriptCache(), count = Number(cache.get("count") || 0);
  if (count >= 30) throw new Error("Too many reports right now. Try again later.");
  cache.put("count", String(count + 1), 3600);
  write("OutageReports", [[Utilities.getUuid(), req.areaId, stamp(start), note, req.resolved ? "Resolved" : "Open", stamp(new Date()), req.token]]);
}
// Only the browser that made a report can resolve it here. Admin can edit any row.
function resolveReport(req) {
  const list = rows("OutageReports");
  const i = list.findIndex(r => r.ReportID === req.id && r.Token === req.token);
  if (i < 0) throw new Error("You can only resolve your own report.");
  book().getSheetByName("OutageReports").getRange(i + 2, 5).setValue("Resolved");
}
