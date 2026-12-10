// Data layer for i77pass.com (Interstate 77, North Carolina line
// to Hillsville, Virginia, over Fancy Gap).
//
// AGENCY: the Virginia Department of Transportation (VDOT) via
// 511 Virginia, https://511.vdot.virginia.gov.
//
// FEED SHAPE (researched live Nov 25, 2026; full notes in the
// project FEED-NOTES.md): VDOT publishes no developer API program
// and no key. Its own 511 Virginia platform (an Iteris TTRIP
// deployment) serves the same datasets its public map and tables
// render from open, keyless addresses, and this layer reads those
// published datasets server side only:
//   Events and work zones: the incidents_wz dataset on VDOT's
//     data host (an object keyed by event id; fields description,
//     jurisdiction, location, route in the form "I-77S", mrm as a
//     string, label, update_time in Unix seconds, coords1 and
//     coords2 as [lon, lat]).
//   Minor incidents: the incidentUnfiltered minor incidents
//     GeoJSON on the same host (properties icon, priority, route
//     in the form "I-77N", mrm as a number, type, location,
//     message_511, id; point geometry).
//   Message signs: the dms map layer on the 511 host (GeoJSON;
//     properties sign_type, DMS_id, DMS_name, text, route, dir,
//     mrm; point geometry). An empty text means the sign is
//     blank; blank signs are never shown.
//   County road conditions: the road_conditions_table dataset
//     (an object keyed by county and city names; an empty object
//     means the county has filed no report, which is missing
//     data, not a clear road).
//   Cameras: inventories come from the bundled snapshot in
//     lib/cameras.json, refreshed by scripts/build-cameras.mjs
//     from the cams map layer on the 511 host, never from a live
//     call during a render. Still URLs are VDOT's own addresses,
//     hot linked per view with credit to VDOT, never stored or
//     rehosted.
//
// THROTTLE: VDOT publishes no rate limit for these datasets. This
// layer polls politely anyway: one call per dataset, server side
// only, every response cached (see the caching contract below),
// far slower than the 511 site's own refresh.
//
// FIELD MAP (from live responses, Nov 25, 2026):
//   incidents_wz record: description (full public sentence text,
//     includes road, county, mile marker, times, and lane
//     effects), route ("I-77S" style: route plus direction
//     letter), mrm (string milepost, can be empty), label (a
//     dash joined classification, for example "Planned Event -
//     WZ - ..." for work zones), update_time (Unix seconds),
//     coords1/coords2 ([lon, lat] ends of the event).
//   minor incident feature: type (for example "Disabled
//     Vehicle", "Crash"), priority ("Minor" seen; higher values
//     treated as severity signals), message_511 (the public
//     sentence), route, mrm, location.
//   Units: neither dataset publishes temperatures. Weather on
//     this site comes from the National Weather Service
//     (lib/weather.js), Fahrenheit native.
//
// CACHING CONTRACT (the master data layer pattern, with the cache
// floor set to the Gold Standard Phase 2 discipline):
//   Layer 1, Next.js fetch cache: every agency fetch uses next
//     revalidate 300 seconds, an AbortSignal timeout, and the site
//     User-Agent below.
//   Layer 2, in memory stale while revalidate: a module Map plus
//     an inflight Map for dedupe. A fresh hit returns instantly, a
//     stale hit returns instantly and refreshes in the background,
//     concurrent renders share one outbound request, and on an
//     upstream error the stale copy (or a cached negative result)
//     is served. Negative results are cached only briefly (10
//     seconds), so a transient failure recovers on the next
//     render instead of poisoning the process; every read also
//     retries with backoff before it is allowed to fail. No
//     fallback chain ever fires a second endpoint when the first
//     call returns empty or errors.
//
// VERDICT LOGIC: Virginia has NO chain control system. There are
// no chain tiers anywhere in this file or on this site, and none
// are ever derived. A segment is CLOSED when a feed event on it
// is a full closure. It is RESTRICTED when it carries any other
// posted event at all (tightened Nov 29, 2026: a posted incident
// whose text matched no restriction keyword, a congestion and
// delay posting, left the segment OPEN while VDOT was posting
// the corridor, a false reassurance). Otherwise it is OPEN.
// With no feed or no data the verdict is the honest STATUS
// UNAVAILABLE fallback, never a guessed OPEN.
// FAIL CLOSED RULE (network standard, Nov 19, 2026; tightened in
// prevention phase 1, Nov 25, 2026): an OPEN verdict requires a
// successful read of BOTH event datasets. If either dataset fails
// to answer (or fails the payload checks in fetchMainEvents), the
// corridor verdict is STATUS UNAVAILABLE, even if the other
// dataset and the signs read answered. Partial source data must
// never render as a verdict: the dataset that failed could be the
// one carrying the closure. A failed read of a closure source
// must never render as an empty road.

import { SEGMENTS, segmentForLat, segmentForMilepost } from "./segments";

const UA = "i77pass.com/1.0 (contact@i77pass.com)";
const FEED_REVALIDATE = 300;
const TTL_MS = 300_000;
// VERDICT READS (false reassurance fix, Nov 26, 2026): the two
// event datasets that decide the verdict refresh on a short 60
// second TTL and read strict (see cachedFetch): a render never
// serves a stale verdict copy, waits at most
// VERDICT_DEADLINE_MS for the refresh, and fails closed when
// the refresh fails or hangs.
const VERDICT_TTL_MS = 60_000;
const VERDICT_DEADLINE_MS = 8_000;
// A failed read is cached only briefly. A transient upstream
// failure (a dropped connection or a slow first answer from a
// cold region) must not poison this process for the full TTL:
// the next render retries within seconds instead of serving
// the failure for minutes.
const NEG_TTL_MS = 10_000;
// Refresh ahead (SPEED, Dec 10, 2026; B-159, the i15pass, 395live,
// grapevinepass and i80pass method): a strict verdict copy older than
// this, still inside its 60 second window, starts the next pull in the
// background while the render answers at once with the copy it has.
// With steady traffic the new copy lands before the old one expires,
// so no render waits the up to 8 seconds of VERDICT_DEADLINE_MS. The
// fail closed rules are unchanged: a copy is never served past its
// window; a failed refresh ahead leaves the cache entry as it was, so
// the good copy expires on time and the next render waits and fails
// closed exactly as before; one pull per feed at a time; a landed pull
// stamps "at" when it lands, so the verdict stamp reads true time.
// Guarded by tests/verdict-refresh-ahead.test.mjs.
export const REFRESH_AHEAD_MS = 30_000;
// STALENESS GUARD (status audit, Nov 25, 2026): cached data may be
// served while it revalidates only up to this age. Beyond it, a
// verdict built on the copy would be stale, so cachedFetch waits
// for a real refresh and fails closed (null, which renders STATUS
// UNAVAILABLE) when the refresh cannot answer. Cap: 60 minutes,
// the network standard for this guard.
const STALE_MAX_MS = 3_600_000;
// PAYLOAD FRESHNESS AND SIZE (prevention phase 1, Nov 25, 2026):
// the incidents_wz body is a full statewide dataset (168 records
// in the live read of Nov 25, 2026, newest update_time minutes
// old, 28 records updated within the hour at 9:35 PM EST). A body
// far below that size, or one whose newest update_time is older
// than the same 60 minute bound, is a frozen or truncated body
// served with HTTP 200, not a live read, and fetchMainEvents
// treats it as a failed read. The minor incidents dataset carries
// no timestamp field at all (verified in its properties), so no
// payload freshness check can run on it; its liveness rides on
// the main dataset checks plus the rule in getCorridor that BOTH
// datasets must answer before any verdict renders.
const BODY_FRESH_MAX_MS = 3_600_000;
const MIN_MAIN_RECORDS = 20;
const TIMEOUT_MS = 20_000;
const FETCH_ATTEMPTS = 3;

const EVENTS_URL =
  "https://data.511-atis-ttrip-prod.iteriscloud.com/datasets/icons/incidents_wz.json";
const MINOR_INCIDENTS_URL =
  "https://data.511-atis-ttrip-prod.iteriscloud.com/datasets/incidentUnfiltered/minor_incidents.geojson";
const SIGNS_URL = "https://511.vdot.virginia.gov/services/511/map/layers/map/dms";
const ROAD_CONDITIONS_URL =
  "https://data.511-atis-ttrip-prod.iteriscloud.com/datasets/roadCondition/road_conditions_table.json";

// Corridor box: the Fancy Gap climb and the Hillsville plateau.
const CORRIDOR = { latMin: 36.5, latMax: 36.82, lonMin: -80.85, lonMax: -80.6, mpMin: 0, mpMax: 15.6 };

// Text cleaning, the same job the master splits across its feed
// parsers: agency strings pass through here before render, so live
// feed text can never put a banned character (em dash, en dash, or
// their HTML entities), raw HTML, or sloppy whitespace on a page.
export function cleanText(value) {
  if (value == null) return "";
  let t = String(value);
  t = t.replace(/&(?:mdash|ndash);|&#(?:8212|8211);|&#x(?:2014|2013);/gi, ", ");
  t = t.replace(/[\u2014\u2013]/g, ", ");
  t = t.replace(/<[^>]*>/g, " ");
  t = t.replace(/\s+/g, " ").trim();
  return t;
}

export function vaConfigured() {
  return true; // keyless published datasets; kept for interface parity
}

const _cache = new Map();
const _inflight = new Map();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// One dataset read with retries. The production failure this
// guards against: a cold server process whose first upstream
// reads fail or time out while the same datasets answer fine
// seconds later, which used to bake STATUS UNAVAILABLE into
// every page the process rendered. A single read now retries
// with backoff before it is allowed to fail, and a 4xx answer
// (a genuinely wrong address) fails fast instead of retrying.
async function doFetch(url) {
  let lastErr = null;
  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        headers: { "User-Agent": UA, Accept: "application/json" },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!res.ok) {
        console.error(`[feeds] ${url} returned HTTP ${res.status} (attempt ${attempt})`);
        throw new Error(`feed returned ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (/feed returned 4\d\d/.test(err?.message || "")) break;
      if (attempt < FETCH_ATTEMPTS) await sleep(attempt === 1 ? 600 : 1800);
    }
  }
  throw lastErr || new Error("feed fetch failed");
}

// Await a refresh with a hard deadline. A hung upstream must
// not stall a verdict render for the full retry ladder (three
// 20 second attempts plus backoff runs about a minute); past
// the deadline the read fails closed (null) while the fetch
// keeps running in the background and still populates the
// cache when it lands.
async function awaitWithDeadline(promise, ms) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  try {
    return await Promise.race([promise, timeout]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// One pull for one feed, registered in _inflight until it settles. A
// success replaces the cache entry; a failure leaves an existing entry
// as it was (it still expires on time) and caches a short negative
// only when there was nothing before.
function startRefresh(url, hit) {
  const promise = doFetch(url)
    .then((value) => {
      _cache.set(url, { at: Date.now(), value });
      _inflight.delete(url);
      return value;
    })
    .catch((err) => {
      _inflight.delete(url);
      console.error(`[feeds] fetch failed for ${url}: ${err && err.name} ${err && err.message}`);
      if (!hit) _cache.set(url, { at: Date.now(), value: null, neg: true });
      throw err;
    });
  _inflight.set(url, promise);
  return promise;
}

// Layer 2: in memory stale while revalidate with inflight dedupe,
// following the master's cachedFetch shape. Returns null on a
// cached negative result or a failed first fetch. Strict reads
// (the verdict datasets) never serve a stale positive copy.
async function cachedFetch(url, { ttl = TTL_MS, strict = false } = {}) {
  const now = Date.now();
  const hit = _cache.get(url);
  if (hit && now - hit.at < (hit.neg ? NEG_TTL_MS : ttl)) {
    if (strict && !hit.neg && now - hit.at > REFRESH_AHEAD_MS && !_inflight.has(url)) {
      startRefresh(url, hit).catch(() => {});
    }
    return hit.value;
  }
  // The guard: a positive hit older than STALE_MAX_MS is never
  // served. It falls through to a real refresh, and a failed
  // refresh returns null instead of the ancient copy.
  // STRICT READS (false reassurance fix, Nov 26, 2026): a stale
  // positive hit is never served at all. The render waits for
  // the refresh, bounded by VERDICT_DEADLINE_MS, and a failed
  // or hung refresh returns null, which renders STATUS
  // UNAVAILABLE. Serving the last good verdict while
  // revalidating is what let this site show CLEAR for minutes
  // after VDOT posted a fog restriction. Negative hits are
  // null already, so they stay servable in both modes, and the
  // non-verdict datasets (signs, county conditions) keep the
  // stale while revalidate behavior above.
  const servableHit =
    hit && (hit.neg || (!strict && now - hit.at <= STALE_MAX_MS)) ? hit : null;
  if (_inflight.has(url)) {
    const pending = _inflight.get(url);
    if (servableHit) {
      pending.catch(() => {});
      return servableHit.value;
    }
    if (strict) return awaitWithDeadline(pending, VERDICT_DEADLINE_MS);
    try {
      return await pending;
    } catch {
      return null;
    }
  }
  const promise = startRefresh(url, hit);
  if (servableHit) {
    promise.catch(() => {});
    return servableHit.value;
  }
  if (strict) return awaitWithDeadline(promise, VERDICT_DEADLINE_MS);
  try {
    return await promise;
  } catch {
    return null;
  }
}

function toNumber(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function unixToDate(v) {
  const n = toNumber(v);
  if (n == null) return null;
  const d = new Date(n > 1e12 ? n : n * 1000);
  return Number.isNaN(d.getTime()) ? null : d;
}

// Route labels arrive as "I-77S" or "I-77N" (route plus direction
// letter) on the events dataset and the same style on the minor
// incidents GeoJSON. Only Interstate 77 belongs to this corridor.
function parseRoute(route) {
  const r = cleanText(route || "").toUpperCase().replace(/\s+/g, "");
  const m = r.match(/^I-?77([NSEW])?$/);
  if (!m) return null;
  const dir = { N: "Northbound", S: "Southbound", E: "Eastbound", W: "Westbound" }[m[1]] || "";
  return { roadway: "I-77", direction: dir };
}

function segmentFor(mp, lat) {
  return segmentForMilepost(mp) || segmentForLat(lat);
}

// The mrm field on incidents_wz records is a span, not a point:
// in the live read of Nov 25, 2026, 80 of 168 records carried a
// range string such as "5.5 to 8.9" (and toNumber on such a string
// is NaN, which silently dropped the milepost entirely). Parse a
// single value or a range into low and high mileposts.
function parseMilepostRange(mrm) {
  if (mrm == null || mrm === "") return null;
  if (typeof mrm === "number") return Number.isFinite(mrm) ? { lo: mrm, hi: mrm } : null;
  const nums = String(mrm).match(/\d+(?:\.\d+)?/g);
  if (!nums || !nums.length) return null;
  const vals = nums.map(Number).filter(Number.isFinite);
  if (!vals.length) return null;
  return { lo: Math.min(...vals), hi: Math.max(...vals) };
}

// Every segment a milepost span overlaps, by the segments' own
// milepost ranges. A span event belongs to all of them, not to
// the one segment its begin marker or its first coordinate point
// happens to sit in.
function segmentsForMilepostSpan(lo, hi) {
  if (lo == null || hi == null) return [];
  const out = SEGMENTS.filter((s) => lo < s.mpTo && hi >= s.mpFrom);
  if (out.length) return out;
  const seg = segmentForMilepost(lo);
  return seg ? [seg] : [];
}

// Every segment a latitude span (coords1 to coords2) overlaps.
// Segment latitude bands run from a segment's latMin to the next
// segment's latMin; the last segment is open at the top.
function segmentsForLatSpan(latA, latB) {
  const lats = [latA, latB].filter((v) => v != null && Number.isFinite(v));
  if (!lats.length) return [];
  const lo = Math.min(...lats);
  const hi = Math.max(...lats);
  const out = [];
  for (let i = 0; i < SEGMENTS.length; i++) {
    const bandLo = SEGMENTS[i].latMin;
    const bandHi = i + 1 < SEGMENTS.length ? SEGMENTS[i + 1].latMin : Infinity;
    if (lo < bandHi && hi >= bandLo) out.push(SEGMENTS[i]);
  }
  if (out.length) return out;
  const seg = segmentForLat(lo);
  return seg ? [seg] : [];
}

// SPAN ASSIGNMENT (prevention phase 1, Nov 25, 2026): an event is
// assigned to every segment its extent overlaps. The extent is,
// in order: the milepost span from mrm, then the latitude span
// from coords1 to coords2. Only a genuinely point sized event
// (minor incidents, which carry one mrm and one point geometry,
// and no extent fields at all) falls back to single point
// assignment.
function segmentsForEvent(fields) {
  if (fields.mpLo != null) {
    const segs = segmentsForMilepostSpan(fields.mpLo, fields.mpHi != null ? fields.mpHi : fields.mpLo);
    if (segs.length) return segs;
  }
  const latSegs = segmentsForLatSpan(fields.lat, fields.lat2);
  if (latSegs.length) return latSegs;
  const seg = segmentFor(fields.milepost != null ? fields.milepost : fields.mpLo, fields.lat);
  return seg ? [seg] : [];
}

// Rule 2 (CLAUDE.md): future or scheduled events never drive a
// verdict. S-593 (Dec 10, 2026): a planned litter pickup record
// ("from 12/10/26 at 7:00 PM until 12/11/26 at 6:00 AM", updated
// Dec 3) held all three segments RESTRICTED for a week before its
// window opened. A record is left out of the verdict ONLY when all
// of these hold: the label starts "Planned", the description names
// at least one "from M/D/YY at H:MM AM|PM" start, every such start
// parses to an Eastern time, every start is after now, and no
// recurring wording (daily, nightly, weekdays, each, every, a day
// name) appears. Anything else, including any text this parser
// cannot read, keeps the record counting, so the verdict stays on
// the cautious side.
const PLANNED_START_RE = /\bfrom (\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}) at (\d{1,2}):(\d{2}) ?([AP])\.?M\.?/gi;
const RECURRING_RE = /\b(?:daily|nightly|weekdays?|weekends?|each|every|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|sundays?)\b/i;

function easternToUtcMs(y, mo, d, h, mi) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  });
  for (const offsetHours of [5, 4]) {
    const t = Date.UTC(y, mo - 1, d, h, mi) + offsetHours * 3600 * 1000;
    const parts = Object.fromEntries(fmt.formatToParts(new Date(t)).map((p) => [p.type, p.value]));
    if (
      Number(parts.year) === y &&
      Number(parts.month) === mo &&
      Number(parts.day) === d &&
      Number(parts.hour) === h &&
      Number(parts.minute) === mi
    ) {
      return t;
    }
  }
  return null;
}

export function plannedNotYetStarted(label, description, nowMs) {
  if (!/^\s*planned\b/i.test(label || "")) return false;
  const text = description || "";
  if (RECURRING_RE.test(text)) return false;
  const starts = [...text.matchAll(PLANNED_START_RE)];
  if (!starts.length) return false;
  for (const m of starts) {
    let y = Number(m[3]);
    if (y < 100) y += 2000;
    const mo = Number(m[1]);
    const d = Number(m[2]);
    let h = Number(m[4]);
    const mi = Number(m[5]);
    if (mo < 1 || mo > 12 || d < 1 || d > 31 || h < 1 || h > 12 || mi > 59) return false;
    const pm = m[6].toUpperCase() === "P";
    if (h === 12) h = pm ? 12 : 0;
    else if (pm) h += 12;
    const t = easternToUtcMs(y, mo, d, h, mi);
    if (t == null || !(t > nowMs)) return false;
  }
  return true;
}

export function buildEvent(fields) {
  const segs = segmentsForEvent(fields);
  const seg = segs[0] || null;
  const description = fields.description || "";
  const typeText = `${fields.type} ${fields.label}`;
  // Full closure: the description or label closes the road, a
  // direction, or all lanes outright. A lane or shoulder closure
  // ("1 right lane closed", "the south right shoulder is closed")
  // never counts here; those are restrictions. A ramp closure is
  // a restriction on the segment, not a closed mainline.
  // Fable audit C-512 I77-1 (Dec 7, 2026): "ramp" anywhere (even a
  // detour sentence) cancelled a closure, and the phrase list missed
  // common VDOT wordings ("I-77 north closed at mile marker 8", "I-77
  // is closed in both directions ... fog", "I-77 NB closed at mm 8",
  // "All north lanes closed", "All travel lanes closed"), so full
  // closures read RESTRICTED. Ramp only now means the first sentence
  // names a ramp and nothing before the ramp word closes the road.
  const firstSentence = description.split(/(?<=[.!?])\s+/)[0] || "";
  const rampAt = firstSentence.search(/\b(?:off-ramp|on-ramp|off ramp|on ramp|exit ramp|entrance ramp|ramp)\b/i);
  const rampOnly =
    rampAt >= 0 &&
    !/\bclosed\b/i.test(firstSentence.slice(0, rampAt)) &&
    !/mainline|travel lanes|all (?:\w+ ){0,2}lanes|both directions/i.test(firstSentence);
  const fullClosure =
    !rampOnly &&
    (/road closed|roadway closed|both directions closed|full closure/i.test(description) ||
      /\ball (?:\w+ ){0,2}lanes\b[^.;]*\bclosed\b/i.test(description) ||
      /\b(?:I-?\s?77|interstate|road|roadway|highway)\b(?:(?!lane|shoulder|ramp)[^.;])*?\b(?:is |are )?closed\b/i.test(description) ||
      /\b(?:NB|SB|northbound|southbound|north|south) (?:is |are )?closed\b/i.test(description) ||
      /full closure/i.test(typeText));
  const laneClosed =
    !fullClosure &&
    (/lane[s]? closed|lanes blocked|lane blocked|shoulder closed|road work|construction|maintenance/i.test(description) ||
      /WZ|work zone|construction/i.test(fields.label || ""));
  const isWeather = /weather|snow|ice|fog|flood|wind|storm/i.test(typeText) || /fog|snow|ice on|flooding|high wind/i.test(description);
  const fog = /fog/i.test(typeText) || /fog/i.test(description);
  const highSeverity = /major|severe|high|critical/i.test(fields.priority || "") || fullClosure;
  const hasRestrictions =
    laneClosed || fog || /restriction|advisory|variable speed|reduced speed|speed limit (?:reduced|lowered)/i.test(description);
  return {
    id: fields.id,
    source: "VDOT",
    type: fields.type || "",
    typeLabel: fields.typeLabel || fields.type || "Event",
    description,
    roadway: "I-77",
    direction: fields.direction || "",
    lat: fields.lat,
    lon: fields.lon,
    lanesAffected: fields.lanesAffected || "",
    isFullClosure: fullClosure,
    isWeather,
    severity: fields.priority || "",
    highSeverity,
    restrictions: fields.restrictions || "",
    hasRestrictions,
    laneClosed,
    reported: fields.reported || null,
    updated: fields.updated || null,
    segmentKey: seg ? seg.key : null,
    segmentKeys: segs.map((x) => x.key),
    segmentSlug: seg ? seg.slug : null,
  };
}

// The main events dataset: incidents and work zones keyed by id.
async function fetchMainEvents() {
  const data = await cachedFetch(EVENTS_URL, { ttl: VERDICT_TTL_MS, strict: true });
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const entries = Object.entries(data);
  // Payload checks (prevention phase 1): a successful HTTP read of
  // a truncated body, or of a frozen body whose newest record
  // update is older than the 60 minute bound, is a failed read.
  if (entries.length < MIN_MAIN_RECORDS) {
    console.error(`[feeds] incidents_wz body has only ${entries.length} records; treating the read as failed`);
    return null;
  }
  let newestUpdate = null;
  for (const [, raw] of entries) {
    const t = toNumber(raw?.update_time);
    if (t != null && (newestUpdate == null || t > newestUpdate)) newestUpdate = t;
  }
  if (newestUpdate != null && Date.now() - newestUpdate * 1000 > BODY_FRESH_MAX_MS) {
    console.error("[feeds] incidents_wz newest update_time is older than 60 minutes; treating the read as failed");
    return null;
  }
  const out = [];
  for (const [id, raw] of entries) {
    const route = parseRoute(raw?.route);
    if (!route) continue;
    const range = parseMilepostRange(raw?.mrm);
    const mp = range ? range.lo : null;
    const c1 = Array.isArray(raw?.coords1) ? raw.coords1 : null;
    const c2 = Array.isArray(raw?.coords2) ? raw.coords2 : null;
    const lon = c1 ? toNumber(c1[0]) : null;
    const lat = c1 ? toNumber(c1[1]) : null;
    const lat2 = c2 ? toNumber(c2[1]) : null;
    const lon2 = c2 ? toNumber(c2[0]) : null;
    if (range != null && (range.hi < CORRIDOR.mpMin || range.lo > CORRIDOR.mpMax)) continue;
    if (range == null) {
      const anyLat = [lat, lat2].some((v) => v != null && v >= CORRIDOR.latMin && v <= CORRIDOR.latMax);
      if (!anyLat) continue;
    }
    const label = cleanText(raw?.label || "");
    if (plannedNotYetStarted(label, cleanText(raw?.description || ""), Date.now())) continue;
    const labelParts = label.split(" - ").map((x) => x.trim()).filter(Boolean);
    const isWz = /WZ/i.test(label) || /work zone/i.test(label);
    const type = isWz ? "roadwork" : "accidentsAndIncidents";
    const typeLabel = labelParts.length > 1 ? labelParts[labelParts.length - 1] : isWz ? "Work zone" : "Incident";
    out.push(
      buildEvent({
        id: String(id),
        type,
        typeLabel,
        label,
        description: cleanText(raw?.description || ""),
        direction: route.direction,
        milepost: mp,
        mpLo: range ? range.lo : null,
        mpHi: range ? range.hi : null,
        lat,
        lat2,
        lon,
        lon2,
        priority: "",
        updated: unixToDate(raw?.update_time),
        reported: unixToDate(raw?.update_time),
      })
    );
  }
  return out;
}

// The minor incidents GeoJSON: disabled vehicles, minor crashes,
// debris. Same normalizer, lighter severity.
async function fetchMinorIncidents() {
  const data = await cachedFetch(MINOR_INCIDENTS_URL, { ttl: VERDICT_TTL_MS, strict: true });
  if (!data || !Array.isArray(data.features)) return null;
  const out = [];
  for (const f of data.features) {
    const p = f?.properties || {};
    const route = parseRoute(p.route);
    if (!route) continue;
    const mp = toNumber(p.mrm);
    // Minor incidents are point events: one mrm value and one
    // point geometry, with no range form and no second coordinate
    // in the dataset (verified live Nov 25, 2026), so single point
    // assignment is the correct extent for this dataset.
    const coords = f?.geometry?.coordinates || [];
    const lon = toNumber(coords[0]);
    const lat = toNumber(coords[1]);
    if (mp != null && (mp < CORRIDOR.mpMin || mp > CORRIDOR.mpMax)) continue;
    if (mp == null && (lat == null || lat < CORRIDOR.latMin || lat > CORRIDOR.latMax)) continue;
    const type = cleanText(p.type || "Incident");
    out.push(
      buildEvent({
        id: String(p.id || f?.id || `${lat},${lon},${type}`),
        type: "accidentsAndIncidents",
        typeLabel: type,
        label: type,
        description: cleanText(p.message_511 || p.location || ""),
        direction: route.direction,
        milepost: mp,
        mpLo: mp,
        mpHi: mp,
        lat,
        lat2: lat,
        lon,
        priority: cleanText(p.priority || ""),
      })
    );
  }
  return out;
}

// Corridor message signs from the dms map layer. Blank signs
// (empty text) are the physical sign showing nothing and are
// dropped, per the feed research rule.
async function fetchSigns() {
  const data = await cachedFetch(SIGNS_URL);
  if (!data || !Array.isArray(data.features)) return null;
  return data.features
    .map((f) => {
      const p = f?.properties || {};
      const route = parseRoute(p.route);
      if (!route) return null;
      const mp = toNumber(p.mrm);
      if (mp == null || mp < CORRIDOR.mpMin || mp > CORRIDOR.mpMax + 1) return null;
      const text = cleanText(p.text || "");
      if (!text) return null;
      const coords = f?.geometry?.coordinates || [];
      return {
        id: String(p.id || p.DMS_id || Math.random()),
        name: cleanText(p.DMS_name || "Message sign"),
        roadway: "I-77",
        messages: [text],
        lat: toNumber(coords[1]),
        lon: toNumber(coords[0]),
      };
    })
    .filter(Boolean);
}

// County road conditions for Carroll County (the corridor's
// county). An empty county object means no report filed; the
// caller surfaces that as no report, never as a clear road.
async function fetchRoadConditions() {
  const data = await cachedFetch(ROAD_CONDITIONS_URL);
  if (!data || typeof data !== "object") return null;
  const carroll = data["Carroll (County)"];
  if (!carroll || typeof carroll !== "object") return null;
  const lines = [];
  for (const [k, v] of Object.entries(carroll)) {
    if (v == null || v === "") continue;
    lines.push(`${cleanText(k)}: ${cleanText(typeof v === "object" ? JSON.stringify(v) : v)}`);
  }
  return lines;
}

function segmentVerdict(meta, events) {
  const closures = events.filter((e) => e.isFullClosure);
  // EVERY posted event counts (false reassurance fix, Nov 29,
  // 2026): an in corridor VDOT posting that matched none of the
  // keyword sets (a congestion and delay incident, a crash with
  // no lane wording) used to leave the segment OPEN while VDOT
  // was actively posting the corridor, which is how this site
  // showed CLEAR on Nov 29, 2026 while the source read
  // RESTRICTED. If VDOT posts an event on a segment, the segment
  // is at least RESTRICTED; the keyword sets on buildEvent now
  // only shape display detail, never the verdict itself.
  const cautionEvents = events.filter((e) => !e.isFullClosure);
  const closed = closures.length > 0;
  const restricted = !closed && cautionEvents.length > 0;
  const rank = closed ? 3 : restricted ? 2 : 0;
  return {
    ...meta,
    ok: true,
    closed,
    restricted,
    rank,
    statusWord: closed ? "CLOSED" : restricted ? "RESTRICTED" : "OPEN",
    statusLine: closed
      ? `I-77 is closed on the ${meta.name} segment.`
      : restricted
        ? `Restrictions or events are posted on the ${meta.name} segment. Drive with care.`
        : `I-77 is open on the ${meta.name} segment with no closures or restrictions posted.`,
    events,
    closures,
    majors: cautionEvents,
  };
}

function unavailableVerdict(meta) {
  return {
    ...meta,
    ok: false,
    closed: false,
    restricted: false,
    rank: -1,
    statusWord: "STATUS UNAVAILABLE",
    statusLine:
      "The live VDOT feed for this segment is not answering, so no current status can be shown. Check 511 Virginia before you drive.",
    events: [],
    closures: [],
    majors: [],
  };
}

function unavailableCorridor(fetchedAt) {
  const segments = {};
  for (const s of SEGMENTS) segments[s.key] = unavailableVerdict(s);
  return {
    ok: false,
    configured: true,
    fetchedAt,
    segments,
    combined: { closed: false, restricted: false, rank: -1, statusWord: "STATUS UNAVAILABLE", events: [] },
    signs: [],
    stations: [],
    restAreas: [],
    alerts: [],
    roadConditions: null,
    agencyAt: null,
  };
}

// The corridor read: all three segments plus the combined verdict
// (worst segment decides, and the corridor only claims a verdict
// when the events read answered), message signs, and the county
// road conditions report. Never throws.
// FAIL CLOSED RULE: if EITHER event dataset fails, every segment
// is unavailable, never open and never a verdict built on partial
// data (prevention phase 1, Nov 25, 2026). Both datasets must
// answer before any verdict renders.
export async function getCorridor() {
  const fetchedAt = new Date();
  try {
    const [mainEvents, minorEvents, rawSigns, roadConditions] = await Promise.all([
      fetchMainEvents(),
      fetchMinorIncidents(),
      fetchSigns(),
      fetchRoadConditions(),
    ]);
    if (mainEvents == null || minorEvents == null) {
      return unavailableCorridor(fetchedAt);
    }
    // The stamp on a verdict is the time the data behind it was
    // actually fetched from VDOT (the cache time of the event
    // datasets that answered), never the render time. The strict
    // read in cachedFetch bounds that age to the 60 second
    // verdict TTL plus one bounded refresh.
    const dataTimes = [];
    { const t = _cache.get(EVENTS_URL)?.at; if (t) dataTimes.push(t); }
    { const t = _cache.get(MINOR_INCIDENTS_URL)?.at; if (t) dataTimes.push(t); }
    const dataFetchedAt = dataTimes.length ? new Date(Math.min(...dataTimes)) : fetchedAt;
    const allEvents = [...(mainEvents || []), ...(minorEvents || [])];
    // Dual stamps (prevention phase 3, Nov 25, 2026): fetchedAt is
    // OUR verified time (when this data layer last confirmed the
    // VDOT datasets). agencyAt is the AGENCY report time: the
    // newest update_time among the in corridor incidents_wz
    // events, which buildEvent carries as each event's updated
    // field. The minor incidents dataset carries no timestamp at
    // all, so it never contributes. When the corridor has no
    // dated events, agencyAt is null and the surfaces show the
    // verified time alone with an honest checked label.
    const agencyOf = (evts) => {
      let newest = null;
      for (const e of evts) {
        const t = e.updated ? new Date(e.updated).getTime() : null;
        if (t != null && !Number.isNaN(t) && (newest == null || t > newest)) newest = t;
      }
      return newest == null ? null : new Date(newest);
    };
    const agencyAt = agencyOf(allEvents);
    const segments = {};
    for (const s of SEGMENTS) {
      const segEvents = allEvents.filter((e) => (e.segmentKeys || [e.segmentKey]).includes(s.key));
      segments[s.key] = { ...segmentVerdict(s, segEvents), fetchedAt: dataFetchedAt, agencyAt: agencyOf(segEvents) };
    }
    const list = SEGMENTS.map((s) => segments[s.key]);
    const worst = list.reduce((a, b) => (b.rank > a.rank ? b : a), list[0]);
    const alerts = allEvents
      .filter((e) => e.isFullClosure || e.isWeather || e.highSeverity)
      .map((e) => ({ id: e.id, headline: e.typeLabel, description: e.description }));
    return {
      ok: true,
      configured: true,
      fetchedAt: dataFetchedAt,
      agencyAt,
      segments,
      combined: {
        ok: true,
        closed: list.some((s) => s.closed),
        restricted: list.some((s) => s.restricted),
        rank: worst.rank,
        statusWord: worst.statusWord,
        events: allEvents,
        agencyAt,
      },
      signs: rawSigns || [],
      stations: [],
      restAreas: [],
      alerts,
      roadConditions,
    };
  } catch (err) {
    console.error("[feeds] corridor fetch failed", err);
    return unavailableCorridor(fetchedAt);
  }
}

export async function getSegmentStatus(segmentKey) {
  const corridor = await getCorridor();
  return corridor.segments[segmentKey];
}

