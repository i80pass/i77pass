#!/usr/bin/env node
// LAYOUT.md type 9 (PARITY, Dec 9, 2026; C-617 queue item 4): the town
// weather page reads H1 band, the segment status bar (with its stamp), then
// the segment cameras with nothing between; the answer line, current
// conditions, next 24 hours and the 7 day forecast follow the cameras.
// Before this the page had no cameras and the answer line sat under the bar.
// Run: node tests/layout-town-weather-type9.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
const src = readFileSync(join(root, "app", "weather", "[town]", "page.js"), "utf8");
const body = src.slice(src.indexOf("return ("));
const at = (re) => { const m = body.match(re); return m ? m.index : -1; };
// Dormant mode (Tracy, Dec 11, 2026): the Check current conditions card
// takes the status bar's place.
const h1 = at(/<h1[\s>]/), bar = at(/<CheckConditions/), cam = at(/<CameraStrip/);
const answer = at(/className="answer-first/), current = at(/aria-label="Current conditions"/);
const hourly = at(/aria-label="Hourly forecast"/), days = at(/aria-label="7 day forecast"/);
check("one conditions card", body.split("<CheckConditions").length - 1 === 1, "count");
check("bar after H1", h1 > -1 && bar > h1, `h1 ${h1}, bar ${bar}`);
check("cameras after bar", cam > bar, `bar ${bar}, cameras ${cam}`);
const between = body.slice(body.indexOf("/>", bar) + 2, cam);
check("nothing between bar and cameras", !/<p[\s>]|<AdSlot|<section|<h2[\s>]/.test(between), between.trim().slice(0, 120));
check("cameras come from the town's segment", /camerasForSegment\(segMeta\.key\)/.test(src) && /cameras=\{cameras\}/.test(body), "not wired");
check("answer line after cameras", answer > cam, `cam ${cam}, answer ${answer}`);
check("forecast order: current, hourly, 7 day, all after cameras", cam < current && current < hourly && hourly < days, `${cam} ${current} ${hourly} ${days}`);
const strip = readFileSync(join(root, "components", "CameraStrip.js"), "utf8");
check("camera rule in CameraStrip (three when more than five)", /cameras\.slice\(0, 3\)/.test(strip) && /SEE ALL WEBCAMS/.test(strip), "rule missing");
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all passing");
