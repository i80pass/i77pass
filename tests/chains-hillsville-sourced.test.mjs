#!/usr/bin/env node
// B-99 and B-84 (Dec 5, 2026, 12:43 AM run). /chains said Virginia has
// "no chain laws" anywhere in the state and that any sign suggesting a
// chain requirement describes "some other state's road": a statewide
// legal claim with no source in the repo. Hillsville "about 2,506 feet,
// the published town elevation" named no publication. Both are out of
// the visitor copy; /chains now points to the live VDOT postings.
// Run: node tests/chains-hillsville-sourced.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8").replace(/\s+/g, " ");
const chains = read("app/chains/page.js");
check("/chains: no statewide chain law claim", !/anywhere else in the state|no chain laws|No chain controls exist|never adopted that system|some other state's road|Virginia runs no chain control program/.test(chains), "claim present");
// Dormant mode (Tracy, Dec 11, 2026): the live list is gone; the answer
// points to VDOT's official report instead.
check("/chains: answer points to the official VDOT report", /Check 511 Virginia, VDOT's official report, before you leave/.test(chains), "missing");
check("/chains: unsourced freeze line out", !/freeze first and hold snow longest/.test(chains), "present");
for (const p of ["lib/towns.js", "app/i-77/page.js"]) {
  check(`${p}: no unsourced Hillsville 2,506 ft copy`, !/2,506 feet|published town elevation[^s]/.test(read(p)), "present");
}
// Round 2 (same run): the same unsourced statewide claim on
// /restrictions, /fancy-gap and the homepage, and the unsourced
// "fog bank forms" and "weather changes fastest" lines on /live-feed.
for (const p of ["app/restrictions/page.js", "app/fancy-gap/page.js", "app/page.js"]) {
  const t = read(p);
  check(`${p}: no statewide chain law claim`, !/no chain laws?|no chain control system|does not run (a )?chain control|does not run chain controls|no law that requires|anywhere else in the state|no chain tiers/i.test(t), "claim present");
}
const feed = read("app/live-feed/page.js");
check("/live-feed: unsourced fog bank and fastest weather lines out", !/fog bank forms|weather changes fastest/.test(feed), "present");
check("/chains: no em or en dash", !/[\u2013\u2014]/.test(chains), "dash found");
console.log(failures ? `\n${failures} failing` : "\nall pass");
process.exit(failures ? 1 : 0);
