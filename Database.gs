// Sheet setup and reading. The Spreadsheet ID is stored in Script Properties.
const TZ = "Asia/Karachi";
const HEADERS = {
  Areas: ["AreaID","AreaName","Active"],
  Schedules: ["ScheduleID","AreaID","Date","StartTime","EndTime","Status","LastUpdated","DataSource"],
  Appliances: ["ApplianceID","ApplianceName","DefaultWattage","Category","Icon"],
  Tariffs: ["TariffID","Category","Rate","EffectiveDate","Source"],
  OutageReports: ["ReportID","AreaID","StartTime","Description","Status","CreatedAt","Token"],
  Settings: ["SettingName","SettingValue"]
};
const AREAS = ["Gulshan-e-Iqbal","North Nazimabad","Nazimabad","Federal B Area","Korangi","Malir","Lyari","Saddar","Gulistan-e-Johar","New Karachi","Landhi","Clifton","Orangi Town"];

function book() {
  return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SPREADSHEET_ID"));
}
function stamp(date, pattern) { return Utilities.formatDate(date, TZ, pattern || "yyyy-MM-dd HH:mm"); }

// Returns sheet rows as objects
function rows(name) {
  const values = book().getSheetByName(name).getDataRange().getValues();
  const head = values.shift();
  return values.filter(r => r[0] !== "").map(r => Object.fromEntries(head.map((h, i) => {
    let v = r[i];
    if (v instanceof Date) v = stamp(v, h === "Date" || h === "EffectiveDate" ? "yyyy-MM-dd" : /^(Start|End)Time$/.test(h) && v.getFullYear() < 1901 ? "HH:mm" : "");
    return [h, v];
  })));
}
function write(name, data) {
  if (!data.length) return;
  const sheet = book().getSheetByName(name);
  sheet.getRange(sheet.getLastRow() + 1, 1, data.length, data[0].length).setNumberFormat("@").setValues(data);
}

// Run once: creates the sheets and sample records. It never overwrites existing data.
function setupDatabase() {
  const ss = book();
  Object.keys(HEADERS).forEach(name => {
    const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
    if (!sheet.getLastRow()) sheet.appendRow(HEADERS[name]);
    sheet.setFrozenRows(1);
  });
  if (!rows("Areas").length) write("Areas", AREAS.map((n, i) => ["A" + (i + 1), n, "Yes"]));
  if (!rows("Appliances").length) write("Appliances", [["Ceiling Fan",75,"🌀"],["Pedestal Fan",60,"🌬️"],["LED Bulb",12,"💡"],["Refrigerator",150,"🧊"],["Air Conditioner",1500,"❄️"],["Television",100,"📺"],["Desktop Computer",200,"🖥️"],["Laptop",65,"💻"],["Washing Machine",500,"🧺"],["Water Pump",750,"🚰"],["Microwave",1200,"🍲"],["Iron",1000,"👕"],["Mobile Charger",10,"🔌"],["Other Custom Appliance",100,"⚙️"]]
    .map((a, i) => ["P" + (i + 1), a[0], a[1], "Home", a[2]]));
  if (!rows("Tariffs").length) write("Tariffs", [["T1","Residential",50,stamp(new Date(),"yyyy-MM-dd"),"DEMO"]]);
  if (!rows("Settings").length) write("Settings", [["Notice","Schedules are demo data, not from K-Electric."]]);
  if (!rows("Schedules").length) refreshDemoSchedules();
}

// Replaces only DEMO rows with 14 new days. Run this before your presentation.
function refreshDemoSchedules() {
  const sheet = book().getSheetByName("Schedules");
  for (let r = sheet.getLastRow(); r > 1; r--) if (sheet.getRange(r, 8).getValue() === "DEMO") sheet.deleteRow(r);
  const data = [], now = new Date();
  for (let d = 0; d < 14; d++) {
    const date = stamp(new Date(now.getTime() + d * 864e5), "yyyy-MM-dd");
    AREAS.forEach((n, i) => [8 + i % 5, 16 + i % 5].forEach((h, k) =>
      data.push([`D${d}-${i}-${k}`, "A" + (i + 1), date, `${String(h).padStart(2,"0")}:00`, `${String(h + 1).padStart(2,"0")}:00`, "Scheduled", stamp(now), "DEMO"])));
  }
  write("Schedules", data);
  CacheService.getScriptCache().remove("data");
}

// Admin edits: stamps LastUpdated (works when the script is opened from the Sheet)
function onEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() === "Schedules" && e.range.getRow() > 1)
    sheet.getRange(e.range.getRow(), 7, e.range.getNumRows(), 1).setValue(stamp(new Date()));
}
