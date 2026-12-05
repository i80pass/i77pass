// Per segment totals for /status-history, built only from the
// entries scripts/log-status.mjs wrote to data/status-log.jsonl.
// The logger runs hourly and writes a line only when a segment's
// status changes, so every duration here is measured between two
// log entries and is good to about the hour. A spell still running
// at the last entry is counted as running, never given an end.
// Pure: no file access, so the page and the test share it. It
// reports history, never the status right now.

import { segmentSpells } from "./segment-record.js";

const valid = (e) => e && e.at && e.segments && !Number.isNaN(new Date(e.at).getTime());
const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric" });

export function hoursLabel(ms) {
  if (ms < 3600000) return "under 1 hour";
  const h = Math.round(ms / 3600000);
  return `about ${h} ${h === 1 ? "hour" : "hours"}`;
}

// segments: [{ slug, name }]. Returns null when the log is empty.
export function historySummary(entries, segments) {
  const rows = (entries || []).filter(valid).sort((a, b) => new Date(a.at) - new Date(b.at));
  if (rows.length === 0) return null;
  const firstAt = rows[0].at;
  const lastAt = rows[rows.length - 1].at;
  const perSegment = (segments || []).map((seg) => {
    const spells = segmentSpells(rows, seg.slug);
    const count = (s) => spells.filter((x) => x.status === s).length;
    let restrictedMs = 0;
    let longest = null;
    for (const sp of spells) {
      if (sp.status !== "RESTRICTED" || !sp.until) continue;
      const ms = new Date(sp.until) - new Date(sp.from);
      restrictedMs += ms;
      if (!longest || ms > longest.ms) longest = { ms, from: sp.from, until: sp.until };
    }
    const running = spells.find((sp) => !sp.until) || null;
    return {
      slug: seg.slug,
      name: seg.name,
      closed: count("CLOSED"),
      restricted: count("RESTRICTED"),
      unavailable: count("STATUS UNAVAILABLE"),
      restrictedMs,
      longest,
      runningStatus: running ? running.status : null,
    };
  });
  return {
    entries: rows.length,
    firstAt,
    lastAt,
    firstDay: dayFmt.format(new Date(firstAt)),
    lastDay: dayFmt.format(new Date(lastAt)),
    perSegment,
  };
}

// The answer sentence at the top of the page.
export function historyLead(summary) {
  if (!summary) return "";
  const closed = summary.perSegment.reduce((n, s) => n + s.closed, 0);
  const restricted = summary.perSegment.reduce((n, s) => n + s.restricted, 0);
  const closedPart = closed === 0 ? "no segment was logged CLOSED" : `segments were logged CLOSED ${closed} ${closed === 1 ? "time" : "times"}`;
  return `From ${summary.firstDay} to ${summary.lastDay}, our log of I-77 between the North Carolina line and Hillsville holds ${summary.entries} ${summary.entries === 1 ? "line" : "lines"} since the first reading: ${closedPart}, and segments moved to RESTRICTED ${restricted} ${restricted === 1 ? "time" : "times"}.`;
}
