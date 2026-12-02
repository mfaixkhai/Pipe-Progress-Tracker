# Pipe Progress Tracker

QC records each pipe's stage result. The PIC views live status. Data is stored in a Google Sheet.

- **Record (QC)**: enter one or many pipe numbers, choose the stage and the result (Pass / Hold / N/A), then Save.
- **Status (PIC)**: shows overall %, progress by stage, and each pipe's stage checklist. Tap a pipe to see its history.

Stages (from the order confirmation): Pipe Expansion, Stress Relief / PWHT, Hydrotest, PAUT, MPI, Mechanical Test, Drift Test, Final Dimensional, Varnish, Marking, Delivery.

Each save adds a row to the `Log` sheet; for each pipe and stage, the newest row wins. Nothing is overwritten, so the Sheet keeps a full audit history.

## Demo mode

Until `SCRIPT_URL` is set in `index.html`, the app runs as a mock: it shows sample data and saves only in that browser. Use **Reset demo** to start again. No Google Sheet is needed.

## Setup (one time, about 5 minutes)

1. Create a Google Sheet, for example "Pipe Progress – SO026044".
2. **Extensions → Apps Script**. Delete the sample code, paste `apps-script/Code.gs`, and save.
3. **Project Settings → Script properties → Add**: `QC_KEY` = a password you give only to QC.
4. **Deploy → New deployment → Web app**. Set *Execute as*: **Me** and *Who has access*: **Anyone**. Deploy, approve access, and copy the web app URL.
5. In `index.html`, replace `PASTE_APPS_SCRIPT_URL_HERE` with that URL. Commit.
6. GitHub repo **Settings → Pages → Deploy from branch** (`main`, `/ root`). Share the Pages link with QC and the PIC.
7. QC: open the link, then **Settings → QC key**, and enter the key once.

If you change `Code.gs` later: **Deploy → Manage deployments → Edit → New version**. That keeps the same URL.

## Add to home screen (full screen app)

- **iPhone**: open the link in **Safari**, then Share → **Add to Home Screen** → Add. Open the app from the new icon.
- **Android (Chrome)**: ⋮ → **Install app** or **Add to Home screen**.
- If it still shows the address bar, delete the icon and add it again. The phone saves the settings when the icon is added.

## Changing stages

Edit `STAGES` in **both** `core.js` and `apps-script/Code.gs`, then redeploy the script.

## Test

```bash
node core.test.js && node pwa.test.js
```
