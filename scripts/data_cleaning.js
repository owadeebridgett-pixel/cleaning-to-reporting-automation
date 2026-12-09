// n8n Code node — Mode: "Run Once for All Items"
const rows = $input.all().map(i => i.json);

// Slash dates such as 1/1/22: work out whether they are M/D or D/M by looking for a part > 12
const slash = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/;
let DMY = false;
for (const s of [...Object.keys(rows[0] || {}), ...Object.values(rows[0] || {}), ...Object.values(rows[1] || {})]) {
  const m = slash.exec(String(s));
  if (m && Number(m[1]) > 12) DMY = true;
}
const pad = n => String(n).padStart(2, '0');

// Turn a date-ish value (ISO text, Date, slash text, or Excel serial number) into YYYY-MM-DD, else null
const toISO = v => {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'string') {
    if (/^\d{4}-\d{2}-\d{2}/.test(v)) return v.slice(0, 10);
    const m = slash.exec(v);
    if (m) {
      const [a, b, y] = [Number(m[1]), Number(m[2]), Number(m[3])];
      const day = DMY ? a : b, month = DMY ? b : a;
      if (month < 1 || month > 12 || day < 1 || day > 31) return null;
      return (y < 100 ? 2000 + y : y) + '-' + pad(month) + '-' + pad(day);
    }
  }
  const n = typeof v === 'number' ? v : (typeof v === 'string' && /^\d{5}$/.test(v) ? Number(v) : NaN);
  if (n >= 30000 && n <= 60000) return new Date(Math.round((n - 25569) * 86400000)).toISOString().slice(0, 10);
  return null;
};

// 1. Find the date columns: either a header ITEM full of dates (header row off)
//    or the COLUMN NAMES themselves being dates (header row on).
let dateCols = [], firstData = -1;
const hIdx = rows.findIndex(r => Object.values(r).filter(v => toISO(v)).length > 10);
if (hIdx !== -1) {
  dateCols = Object.entries(rows[hIdx]).filter(([, v]) => toISO(v)).map(([k, v]) => [k, toISO(v)]);
  firstData = hIdx + 1;
} else if (rows.length && Object.keys(rows[0]).filter(k => toISO(k)).length > 10) {
  dateCols = Object.keys(rows[0]).filter(k => toISO(k)).map(k => [k, toISO(k)]);
  firstData = 0;
} else {
  const r0 = rows[0] || {};
  throw new Error('No dates found. Items: ' + rows.length + ' | first item keys: ' +
    Object.keys(r0).slice(0, 5).join(', ') + ' | sample values: ' +
    Object.values(r0).slice(0, 5).map(String).join(', '));
}

// 2. Area/Team columns = the first two non-date columns of the first data row
const dateKeys = new Set(dateCols.map(([k]) => k));
const labelKeys = Object.keys(rows[firstData]).filter(k => !dateKeys.has(k));
const [AREA_KEY, TEAM_KEY] = labelKeys;

// 3. Fill Area down, skip spacer/Totals rows, unpivot
let area = null;
const out = [];
for (const r of rows.slice(firstData)) {
  const team = r[TEAM_KEY];
  if (!team || /^totals?$/i.test(String(team).trim())) continue;
  if (r[AREA_KEY]) area = String(r[AREA_KEY]).trim();
  for (const [key, date] of dateCols) {
    const v = r[key];
    if (v === undefined || v === null || v === '') continue;
    out.push({ json: { area, team: String(team).trim(), report_date: date,
                       sales_amount: Math.round(Number(v) * 100) / 100 } });
  }
}
return out;
