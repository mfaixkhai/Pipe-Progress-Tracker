// Google Apps Script backend. Paste into Extensions > Apps Script of the Google Sheet.
// Keep STAGES/STATUSES in sync with core.js.
const STAGES = [
  'Pipe Expansion', 'Stress Relief / PWHT', 'Hydrotest', 'PAUT', 'MPI',
  'Mechanical Test', 'Drift Test', 'Final Dimensional', 'Varnish', 'Marking', 'Delivery',
];
const STATUSES = ['Pass', 'Hold', 'N/A'];
const SHEET = 'Log';

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(['Time', 'Pipe No', 'Stage', 'Status', 'Inspector', 'Remark']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// PIC view: read-only, returns every log row
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1).map(v => ({
    time: v[0], pipe: String(v[1]), stage: v[2], status: v[3], inspector: v[4], remark: v[5],
  }));
  return json_({ ok: true, rows });
}

// QC entry: appends one row per pipe. Needs the QC_KEY script property.
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const key = PropertiesService.getScriptProperties().getProperty('QC_KEY');
    if (!key || d.key !== key) return json_({ ok: false, error: 'Wrong QC key' });
    if (!STAGES.includes(d.stage)) throw new Error('Unknown stage');
    if (!STATUSES.includes(d.status)) throw new Error('Unknown status');
    const pipes = [...new Set((d.pipes || []).map(p => String(p).trim()).filter(Boolean))];
    if (!pipes.length || pipes.length > 200) throw new Error('Enter 1 to 200 pipe numbers');
    if (!String(d.inspector || '').trim()) throw new Error('Inspector name required');

    const now = new Date();
    const rows = pipes.map(p => [now, safe_(p), d.stage, d.status, safe_(d.inspector), safe_(d.remark)]);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sh = sheet_();
      const r = sh.getLastRow() + 1;
      sh.getRange(r, 2, rows.length, 5).setNumberFormat('@'); // keep "001" as text, not 1
      sh.getRange(r, 1, rows.length, 6).setValues(rows);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true, saved: rows.length });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

// Trim length and block formula injection (=, +, -, @)
function safe_(s) {
  s = String(s || '').trim().slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
