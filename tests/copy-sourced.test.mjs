#!/usr/bin/env node
// i77pass copy, sourced facts only (STYLE.md 2 and 4).
// Dec 4, 2026, 4:43 PM run: Fancy Gap copy said the fog "often lifts
// within an hour or two of sunrise", that "the worst fog is a morning
// phenomenon", that waiting "works here more often than drivers
// expect", that towns "have absorbed waiting drivers for decades"; the
// restrictions page ranked fog and winter weather as what "most often"
// stops the climb and named the posting met "most often"; the plateau
// FAQ said it is "usually the first part of the corridor to freeze".
// Dec 4, 2026, 5:45 PM: the homepage, Fancy Gap, I-77 and segment copy said
// (and the restrictions page) said "a quarter" of the traffic on the climb is trucks; no source we can cite.
// Dec 4, 2026, 6:45 PM: "about 40,000 vehicles a day", "one of the longest
// steady climbs on any interstate in Virginia", "half the eastern seaboard"
// and a wind advisory "usually aimed at this segment" had no source we can cite.
// Run: node tests/copy-sourced.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const files = ["app/fancy-gap/page.js", "app/restrictions/page.js", "lib/segments.js", "app/page.js", "app/i-77/page.js"];
const all = files.map((p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8")).join(" ").replace(/\s+/g, " ");
for (const re of [/often lifts within/i, /morning phenomenon/i, /more often than drivers expect/i, /for decades/i, /causes that most often/i,
  /you will meet most often/i, /usually the first part of the corridor to freeze/i,
  /\bquarter of\b[^.]{0,30}(traffic|trucks|vehicles)/i, /(traffic|commercial)[^.]{0,40}\bquarter\b/i,
  /percent of (the )?[^.]{0,20}(traffic|vehicles) (is|are) trucks/i,
  /40,000 vehicles/i, /longest steady climb/i, /half the eastern seaboard/i, /usually aimed/i]) {
  check(`no unsourced claim ${re}`, !re.test(all));
}
check("no em or en dash", !/[\u2013\u2014]/.test(all));
console.log(failures ? `\n${failures} failing` : "\nall pass");
process.exit(failures ? 1 : 0);
