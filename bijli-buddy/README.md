# Bijli Buddy
Smart Electricity, Smarter Savings. Phases 1 to 3. Without a backend it runs on built-in demo data (reporting is off).

## 1. Make the database
1. Go to sheets.google.com and create a blank sheet named "Bijli Buddy DB".
2. Copy the **Spreadsheet ID**: the text between `/d/` and `/edit` in its address.

## 2. Add the backend
1. In the sheet: Extensions > Apps Script.
2. Paste `backend/Code.gs` over the contents of `Code.gs`. Click + > Script, name it `Database`, and paste `backend/Database.gs`. Save.
3. **Enter the Spreadsheet ID here:** Project Settings (gear) > Script Properties > Add: name `SPREADSHEET_ID`, value = your ID.
4. In the editor, choose `setupDatabase` in the function list, click Run and approve access.
5. Deploy > New deployment > type Web app. Execute as **Me**, Who has access **Anyone**. Deploy.
6. Copy the URL ending in `/exec`.

## 3. Connect the website
**Enter the deployment URL here:** `js/config.js`, `API_URL: "https://script.google.com/macros/s/.../exec"`

## 4. Publish on GitHub Pages
Create a public repository, upload everything inside this folder, then Settings > Pages > Deploy from a branch > `main`, `/ (root)`.

## Admin: manage data in the Sheet
Only people with edit access to the Sheet are admins. Keep it private.
- **Add an outage:** new row in Schedules with a unique ScheduleID, AreaID from Areas, Date `2026-12-31`, times `14:00` (24-hour), Status `Scheduled`, DataSource `Manual`.
- **Cancel one:** set Status to `Cancelled`.
- **Demo rows:** have DataSource `DEMO`. Run `refreshDemoSchedules` before a presentation (they last 14 days).
- **Areas:** Active `Yes` or `No`. **Tariffs:** add a row; the latest effective date is used unless a visitor saved their own rate.
- **Reports:** set Status to `Resolved` or `Removed`.
Changes can take about a minute to appear; then refresh the page.

## After changing backend code
Deploy > Manage deployments > edit > Version: New version > Deploy. The URL stays the same.

## Good to know
- The web app is public: anyone with the URL can read schedules and reports, and send reports. Limits reduce spam but cannot fully stop it.
- Offline: open pages keep working with saved data. GitHub Pages cannot load a new page without internet.
- No API keys are needed in this phase.

## Test checklist
- [ ] Schedule page shows your Sheet's times and "Last updated"
- [ ] Editing a time in the Sheet changes the website
- [ ] A report appears in OutageReports, and a duplicate is refused
- [ ] "Power is back" marks your report Resolved
- [ ] Turning internet off shows the offline message

Official guides: https://developers.google.com/apps-script/guides/web and https://docs.github.com/pages
