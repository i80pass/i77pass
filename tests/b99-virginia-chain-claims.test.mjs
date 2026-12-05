#!/usr/bin/env node
// B-99 follow up (Dec 5, 2026): two lines still stated a statewide
// Virginia chain fact this site cannot source: /chains "because
// Virginia has no chain tiers" and /about "chain control tiers that
// Virginia does not have". Both now say only what this site shows
// (no chain tier, never invented) and what VDOT posts.
// Run: node tests/b99-virginia-chain-claims.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const strip = (s) => s.replace(/^\s*\/\/.*$/gm, "");
const read = (p) => strip(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));
const bad = [/Virginia has no chain/i, /that Virginia does not have/i, /no chain laws? anywhere/i, /Virginia has NO chain control/i];
for (const p of ["app/chains/page.js", "app/about/page.js", "app/page.js", "app/restrictions/page.js", "app/i-77/page.js", "app/alerts/page.js", "app/fancy-gap/page.js", "lib/segments.js"]) {
  const src = read(p);
  for (const re of bad) check(`${p}: no unsourced statewide chain claim ${re}`, !re.test(src));
}
check("chains: truck answer still points to VDOT postings", /set and published by VDOT/.test(read("app/chains/page.js")));
if (failures) { console.log(`${failures} failure(s)`); process.exit(1); }
console.log("all passed");
