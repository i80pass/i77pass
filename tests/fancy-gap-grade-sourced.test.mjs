#!/usr/bin/env node
// i77pass Fancy Gap grade claims, sourced facts only (STYLE.md 2).
// Dec 4, 2026, 7:43 PM run: copy across the homepage, Fancy Gap, I-77,
// compare, route, about, shutdown and segment pages said the climb is
// "six miles" at "four percent" and "gains 1,400 feet". No VDOT or NCDOT
// reference we can cite gives the grade, and the six miles does not match
// the exit numbers (milepost 0 to Exit 8). Copy now gives the length by the
// exit numbers and the elevations from the segment registry (lib/segments.js).
// Also out: "7.5 million dollars" for the speed system and "the first part
// of the corridor to freeze" (no source).
// Run: node tests/fancy-gap-grade-sourced.test.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
const root = new URL("..", import.meta.url).pathname;
const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : /\.(js|jsx|mjs)$/.test(n) ? [p] : []; });
const all = [...walk(join(root, "app")), ...walk(join(root, "lib"))].map((p) => readFileSync(p, "utf8")).join(" ").replace(/\s+/g, " ");
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };
for (const re of [/four percent/i, /\b4 ?(percent|%) grade/i, /six mile (climb|grade)/i, /six miles (of|at|down|later|of grade)/i, /in six miles/i,
  /(gain|gains|climbs?) (about |roughly )?1,400 feet/i, /7\.5 million/i, /first part of the corridor to freeze/i]) {
  check(`no unsourced grade claim ${re}`, !re.test(all));
}
check("climb length given by exit numbers", /Exit 8 at Fancy Gap, about 8 miles by the exit numbers/.test(all));
check("no em or en dash", !/[\u2013\u2014]/.test(all));
console.log(failures ? `\n${failures} failing` : "\nall pass");
process.exit(failures ? 1 : 0);
