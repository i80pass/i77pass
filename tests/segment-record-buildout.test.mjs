#!/usr/bin/env node
// Segment page build outs, Dec 4, 2026, 9:43 PM run: "hillsville va road
// conditions" (/segments/fancy-gap-to-hillsville) and "i-77 nc virginia line"
// (/segments/state-line-to-lambsburg). Each segment page now carries our own
// record for that segment from data/status-log.jsonl (lib/segment-record.js):
// every logged spell outside OPEN with its start and end, labeled as history,
// never as the current status. Also guards the test files against literal
// dash characters (B-85).
// Run: node tests/segment-record-buildout.test.mjs
import { readFileSync, existsSync, readdirSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const DASH = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");

const libUrl = new URL("../lib/segment-record.js", import.meta.url);
check("lib/segment-record.js exists", existsSync(libUrl));
if (existsSync(libUrl)) {
  const { segmentSpells, segmentRecordSentences } = await import(libUrl);
  const E = (at, a, b) => ({ at, segments: { a, b } });
  check("no entries means no spells", segmentSpells([], "a").length === 0 && segmentRecordSentences([], "Seg A").length === 0);
  const entries = [
    E("2026-11-26T13:00:00Z", "RESTRICTED", "OPEN"),
    E("2026-11-25T12:00:00Z", "OPEN", "OPEN"),
    E("2026-11-26T15:00:00Z", "OPEN", "CLOSED"),
    E("2026-11-27T12:00:00Z", "RESTRICTED", "OPEN"),
    E("bad", "CLOSED", "CLOSED"),
  ];
  const a = segmentSpells(entries, "a");
  check("two spells for segment a, sorted", a.length === 2 && a[0].status === "RESTRICTED" && a[0].until === "2026-11-26T15:00:00Z", JSON.stringify(a));
  check("last spell still open in the log has no end", a[1].until === null, JSON.stringify(a[1]));
  const b = segmentSpells(entries, "b");
  check("segment b closed once, ended next entry", b.length === 1 && b[0].status === "CLOSED" && b[0].until === "2026-11-27T12:00:00Z", JSON.stringify(b));
  check("bad timestamps ignored", !a.some((s) => s.from === "bad"));
  const sents = segmentRecordSentences(entries, "Seg A", "a");
  const text = sents.join(" ");
  check("sentences say it is our log and give the span", /our log/i.test(text) && /Nov 25, 2026/.test(text), text);
  check("sentences count restricted spells", /RESTRICTED 2 times/.test(text), text);
  check("sentences say no CLOSED when none", /never logged CLOSED/.test(text), text);
  check("never claims the current status", !/right now|currently|is open/i.test(text), text);
  check("no dash in sentences", !DASH.test(text));
  const real = readFileSync(new URL("../data/status-log.jsonl", import.meta.url), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  check("real log gives the state line segment a record", segmentSpells(real, "state-line-to-lambsburg").length > 0);
}

const page = readFileSync(new URL("../app/segments/[slug]/page.js", import.meta.url), "utf8");
check("segment page renders our record", /segment-record/.test(page) && /Our record for/.test(page));
check("record sits after the cameras", page.indexOf("<CameraStrip") < page.indexOf("Our record for"));
check("Hillsville title", page.includes("Hillsville VA Road Conditions on I-77 Today"));
check("state line title", page.includes("I-77 at the NC Virginia Line: Road Conditions Today"));
check("record FAQ added", /What does our log show for/.test(page));
check("no dash in page", !DASH.test(page));

for (const f of readdirSync(new URL("./", import.meta.url))) {
  if (!f.endsWith(".mjs")) continue;
  const s = readFileSync(new URL(`./${f}`, import.meta.url), "utf8");
  check(`no literal dash in tests/${f}`, !DASH.test(s));
}

console.log(failures === 0 ? "ALL PASS" : `${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
