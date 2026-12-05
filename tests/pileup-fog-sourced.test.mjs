// i77pass B-90 (Dec 4, 2026, 10:43 PM run). Run:
// node tests/pileup-fog-sourced.test.mjs
// Source: Virginia State Police spokeswoman Corinne Geller, reported
// April 1, 2013 (also in the NCDOT fog study): the March 31, 2013 I-77
// pileup near Fancy Gap involved 95 vehicles in 17 separate crashes
// within about a one mile span. The copy said 96 vehicles and 18
// crashes. The 1997, 2005 and 2010 counts and fog frequency lines
// ("the common pattern", "the fog lives at the top", "tends to sit in
// the dips") had no source (STYLE.md 2 and 4) and are out.
import { readFileSync } from "node:fs";
const files = ["lib/segments.js", "app/page.js", "app/shutdown/page.js", "app/fancy-gap/page.js", "app/i-77/page.js"];
const text = Object.fromEntries(files.map((p) => [p, readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\s+/g, " ")]));
const all = Object.values(text).join(" ");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
for (const re of [/\b96 vehicles\b/i, /\b18 (separate )?crashes\b/i, /\b1997\b/, /\b2005\b/, /more than 70/i, /about 56 vehicles/i,
  /common pattern/i, /normal Fancy Gap pattern/i, /fog lives at the top/i, /where the fog happens/i, /tends to sit in the dips/i,
  /where the fog sits/i, /weather boundary/i, /is common here/i, /first to freeze/i, /widest on the corridor/i, /pattern in every investigation/i,
  /known for\b.*craft/i, /largest of several/i]) {
  check(`no unsourced or wrong claim ${re}`, !re.test(all));
}
const seg = text["lib/segments.js"];
check("segments.js carries the sourced 2013 count", /95 vehicles were involved in 17 separate crashes within about a one mile span/.test(seg));
for (const f of files.slice(1)) check(`${f} 2013 count matches (95 and 17)`, !/2013/.test(text[f]) || /95 vehicles were involved in 17 (separate )?crashes/.test(text[f]));
check("no em or en dash", !/[\u2013\u2014]/.test(all));
const { SEGMENTS } = await import("../lib/segments.js");
check("segments module still loads three segments", SEGMENTS.length === 3);
if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
