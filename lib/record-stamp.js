// Stamp for dated archive entries (status history and the closure
// log), in the corridor's Eastern time zone. Dormant mode (Tracy,
// Dec 11, 2026): formats a past log time only, never a live read.

export function recordStamp(at) {
  const d = at instanceof Date ? at : new Date(at);
  if (Number.isNaN(d.getTime())) return "";
  return d
    .toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/New_York",
      timeZoneName: "short",
    })
    .toUpperCase();
}
