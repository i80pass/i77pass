// Our own I-77 record for the /alerts page ("is i-77 open").
// Reads the entries scripts/log-status.mjs wrote to
// data/status-log.jsonl (one line each time a segment's status
// changes) and counts, per segment, how many times the segment
// moved into each status other than OPEN. Pure: no file access,
// so the page and the test share it. It never reports anything
// the log does not hold: no entries means no record.

const NOT_OPEN = ["CLOSED", "RESTRICTED", "STATUS UNAVAILABLE"];

const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric" });

export function formatLogDay(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : dayFmt.format(d);
}

// entries: [{ at, segments: { slug: status } }] in any order.
// segments: [{ slug, name }] in display order.
export function summarizeLog(entries, segments) {
  const rows = (entries || [])
    .filter((e) => e && e.at && e.segments && !Number.isNaN(new Date(e.at).getTime()))
    .sort((a, b) => new Date(a.at) - new Date(b.at));
  if (rows.length === 0) return null;
  const perSegment = segments.map((s) => {
    const counts = Object.fromEntries(NOT_OPEN.map((k) => [k, 0]));
    let prev = null;
    for (const e of rows) {
      const cur = e.segments[s.slug] || null;
      if (cur && cur !== prev && cur in counts && prev !== null) counts[cur] += 1;
      prev = cur;
    }
    return { slug: s.slug, name: s.name, counts };
  });
  const total = (k) => perSegment.reduce((n, s) => n + s.counts[k], 0);
  return {
    first: rows[0].at,
    last: rows[rows.length - 1].at,
    lines: rows.length,
    closed: total("CLOSED"),
    restricted: total("RESTRICTED"),
    unavailable: total("STATUS UNAVAILABLE"),
    perSegment,
  };
}

const times = (n) => `${n} ${n === 1 ? "time" : "times"}`;

// One plain sentence per fact, built only from the summary.
export function recordSentences(sum) {
  if (!sum) return [];
  const span = `From our log, ${formatLogDay(sum.first)} to ${formatLogDay(sum.last)}`;
  const out = [];
  out.push(
    sum.closed === 0
      ? `${span}: no segment was logged CLOSED.`
      : `${span}: segments were logged CLOSED ${times(sum.closed)}.`
  );
  if (sum.restricted > 0) {
    const parts = sum.perSegment.filter((s) => s.counts.RESTRICTED > 0).map((s) => `${s.name} ${s.counts.RESTRICTED}`);
    out.push(`Segments moved to RESTRICTED ${times(sum.restricted)}: ${parts.join(", ")}.`);
  } else {
    out.push("No segment moved to RESTRICTED in that time.");
  }
  // Dormant mode (Tracy, Dec 11, 2026): no status label in visitor text.
  if (sum.unavailable > 0) out.push(`The state feed did not answer a read ${times(sum.unavailable)}.`);
  return out;
}
