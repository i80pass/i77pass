#!/usr/bin/env node
// Dec 4, 2026, 11:43 PM run. B-95: the homepage fog FAQ carried
// unsourced weather lore ("Moist air from the North Carolina
// Piedmont", "The fog is local") and a storm timing claim ("hours
// before the valley"). /status-history said the log was empty while
// data/status-log.jsonl holds entries: it is now built out from our
// own log (lib/history-summary.js), labeled as history.
// Run: node tests/status-history-fog-faq.test.mjs
import { readFileSync, existsSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const DASH = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

const home = read("app/page.js");
check("fog meteorology lore out", !/North Carolina Piedmont|The fog is local|cools into cloud/.test(home));
check("storm timing claim out", !/hours before the valley/.test(home));
check("fog FAQ points to cameras and signs", /How do I check for fog on Fancy Gap\?/.test(home));

const libUrl = new URL("../lib/history-summary.js", import.meta.url);
check("lib/history-summary.js exists", existsSync(libUrl));
if (existsSync(libUrl)) {
  const { historySummary, historyLead, hoursLabel } = await import(libUrl);
  const segs = [{ slug: "a", name: "Seg A" }, { slug: "b", name: "Seg B" }];
  const E = (at, a, b) => ({ at, segments: { a, b } });
  check("empty log gives null", historySummary([], segs) === null);
  const entries = [
    E("2026-11-25T12:00:00Z", "OPEN", "OPEN"),
    E("2026-11-25T14:00:00Z", "RESTRICTED", "OPEN"),
    E("2026-11-25T22:00:00Z", "OPEN", "CLOSED"),
    E("2026-11-26T01:00:00Z", "RESTRICTED", "OPEN"),
    E("2026-11-26T03:00:00Z", "OPEN", "OPEN"),
    E("2026-11-27T03:00:00Z", "RESTRICTED", "OPEN"),
    E("nope", "CLOSED", "CLOSED"),
  ];
  const s = historySummary(entries, segs);
  const a = s.perSegment[0], b = s.perSegment[1];
  check("counts valid entries only", s.entries === 6, `${s.entries}`);
  check("segment a restricted 3 spells", a.restricted === 3 && a.closed === 0, JSON.stringify(a));
  check("hours count only ended spells (8 + 2)", Math.round(a.restrictedMs / 3600000) === 10, `${a.restrictedMs}`);
  check("longest spell is the 8 hour one", a.longest && Math.round(a.longest.ms / 3600000) === 8);
  check("running spell flagged, not ended", a.runningStatus === "RESTRICTED");
  check("segment b closed once", b.closed === 1 && b.restricted === 0 && b.runningStatus === null);
  const lead = historyLead(s);
  check("lead says our log and span", /our log/.test(lead) && /Nov 25, 2026/.test(lead), lead);
  check("lead counts closed and restricted", /CLOSED 1 time/.test(lead) && /RESTRICTED 3 times/.test(lead), lead);
  check("lead never states the road now", !/right now|currently|is open/i.test(lead));
  check("hours label", hoursLabel(1800000) === "under 1 hour" && hoursLabel(3600000) === "about 1 hour");
  check("no dash in lead", !DASH.test(lead));
}

const page = read("app/status-history/page.js");
check("page no longer claims the history is empty", !/Why is the history empty/.test(page));
check("page uses the summary", /historySummary\(/.test(page));
const title = page.match(/title: "([^"]*)"/)?.[1] || "";
check("title before site name at most 60", title.replace(/ \| [a-z0-9]+\.com$/, "").length <= 60, title);
const desc = page.match(/description:\s*"([^"]*)"/)?.[1] || "";
check("description at most 155", desc.length > 0 && desc.length <= 155, `${desc.length}`);
for (const f of ["app/page.js", "app/status-history/page.js", "lib/history-summary.js"]) check(`no dash in ${f}`, !DASH.test(read(f)));
const log = read("data/status-log.jsonl").split("\n").filter(Boolean).length;
check("live log has entries", log > 0);

console.log(failures ? `\n${failures} failure(s)` : "\nall pass");
process.exit(failures ? 1 : 0);
