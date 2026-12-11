// Our own record for one I-77 segment, for the segment pages.
// Reads the entries scripts/log-status.mjs wrote to
// data/status-log.jsonl (one line each time any segment's status
// changes) and turns one segment's column into spells: each run
// of a status other than OPEN, with the entry time it started and
// the entry time it ended. A spell still running at the last
// entry has no end. Pure: no file access, so the page and the
// test share it. It reports only what the log holds, as history,
// never as the status right now (that is 511 Virginia's job since the
// site went dormant on Dec 11, 2026).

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
  // Dormant mode (Tracy, Dec 11, 2026): no status label in visitor text.
  if (n("STATUS UNAVAILABLE") > 0) out.push(`The state feed did not answer a read ${times(n("STATUS UNAVAILABLE"))}.`);
  return out;
}

// Dormant mode (Tracy, Dec 11, 2026): the record is a dated archive,
// so a spell is labelled in plain words, never as a status verdict.
export function spellLabel(status) {
  if (status === "OPEN") return "Open";
  if (status === "CLOSED") return "Closed";
  if (status === "RESTRICTED") return "Restricted";
  if (status === "STATUS UNAVAILABLE") return "Feed did not answer";
  return String(status || "");
}

export function spellSpan(s) {
  return s.until
    ? `from ${formatSpellTime(s.from)} until ${formatSpellTime(s.until)}`
    : `from ${formatSpellTime(s.from)}, the last logged state before the record ended on December 11, 2026`;
}
