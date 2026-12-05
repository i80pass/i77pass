// Our own record for one I-77 segment, for the segment pages.
// Reads the entries scripts/log-status.mjs wrote to
// data/status-log.jsonl (one line each time any segment's status
// changes) and turns one segment's column into spells: each run
// of a status other than OPEN, with the entry time it started and
// the entry time it ended. A spell still running at the last
// entry has no end. Pure: no file access, so the page and the
// test share it. It reports only what the log holds, as history,
// never as the status right now (that is the verdict bar's job).

const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

const valid = (e) => e && e.at && e.segments && !Number.isNaN(new Date(e.at).getTime());

export function formatSpellTime(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : `${timeFmt.format(d)} ET`;
}

// entries: [{ at, segments: { slug: status } }] in any order.
export function segmentSpells(entries, slug) {
  const rows = (entries || []).filter(valid).sort((a, b) => new Date(a.at) - new Date(b.at));
  const spells = [];
  let cur = null;
  for (const e of rows) {
    const st = e.segments[slug] || null;
    if (cur && st !== cur.status) {
      cur.until = e.at;
      spells.push(cur);
      cur = null;
    }
    if (!cur && st && st !== "OPEN") cur = { status: st, from: e.at, until: null };
  }
  if (cur) spells.push(cur);
  return spells;
}

const times = (n) => `${n} ${n === 1 ? "time" : "times"}`;

// Plain sentences built only from the log.
export function segmentRecordSentences(entries, name, slug) {
  const rows = (entries || []).filter(valid).sort((a, b) => new Date(a.at) - new Date(b.at));
  if (rows.length === 0) return [];
  const spells = segmentSpells(rows, slug);
  const first = dayFmt.format(new Date(rows[0].at));
  const last = dayFmt.format(new Date(rows[rows.length - 1].at));
  const n = (s) => spells.filter((x) => x.status === s).length;
  const out = [`From our log, ${first} to ${last}, for ${name}:`];
  out.push(n("CLOSED") === 0 ? "the segment was never logged CLOSED." : `the segment was logged CLOSED ${times(n("CLOSED"))}.`);
  out.push(n("RESTRICTED") === 0 ? "It never moved to RESTRICTED." : `It moved to RESTRICTED ${times(n("RESTRICTED"))}.`);
  if (n("STATUS UNAVAILABLE") > 0) out.push(`The feed read failed and it showed STATUS UNAVAILABLE ${times(n("STATUS UNAVAILABLE"))}.`);
  return out;
}
