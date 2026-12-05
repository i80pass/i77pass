// i77pass sourced copy (Dec 4, 2026, 8:43 PM run). Run:
// node tests/fog-hillsville-sourced.test.mjs
// STYLE.md 2 and 4: "fogged in roughly a third of the year" is credited
// to VDOT with no VDOT page recorded; "worst pileup record on any
// corridor this network covers" is an unsourced superlative; Hillsville
// was said to have "a hospital" (none recorded in the repo; the area
// hospital we know of is not in Hillsville), plus "full service town"
// lore, plateau weather lore and drive times in minutes with no source.
// Distances by exit numbers stay: I-77 exits are numbered by milepost.
import { readFileSync } from "node:fs";
const files = ["app/page.js", "app/fancy-gap/page.js", "app/about/page.js", "app/mount-airy-to-hillsville/page.js", "lib/towns.js", "lib/segments.js"];
const all = files.map((p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8")).join(" ").replace(/\s+/g, " ");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
for (const re of [/third of the year/i, /worst on any corridor this network covers/i, /worst pileup record on any corridor/i, /and it is not close/i, /hospital/i,
  /full service town/i, /full service stop/i, /main supply town/i, /honest plateau weather/i, /roughly ten minutes/i, /Roughly 20 minutes/i, /roughly 15 minutes/i, /about 15 minutes/i, /ten minutes/i]) {
  check(`no unsourced claim ${re}`, !re.test(all));
}
check("Hillsville to Fancy Gap distance by exit numbers kept", /About six miles on I-77, Exit 14 to Exit 8/.test(all));
check("2013 pileup fact kept (sourced count, B-90)", /95 vehicles were involved in 17 separate crashes/.test(all));
check("no em or en dash", !/[\u2013\u2014]/.test(all));
if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
