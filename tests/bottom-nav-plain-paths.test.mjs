#!/usr/bin/env node
// PARITY (Dec 9, 2026, 10:28 AM run; run: node tests/bottom-nav-plain-paths.test.mjs).
// B-145: the phone bottom menu appended ?region=I-77 to every link,
// so Home, Cameras, Alerts and the fourth item each had a duplicate
// parameter URL in Google. i80pass links plain paths for its default
// region. Fails before: the parameter is added unconditionally. Passes
// after: the default region gives "" and only another region adds it.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = readFileSync(join(root, "components", "BottomNav.js"), "utf8");
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };
const m = src.match(/const regionParam = ([^\n]+);/);
check("regionParam line found", !!m);
const expr = m ? m[1] : "";
check("default region gives a plain path", /region === "I-77" \? ""/.test(expr));
// Evaluate the expression for the default and another region.
const evalFor = (region) => Function("region", `return ${expr};`)(region);
check("default region evaluates to empty", m && evalFor("I-77") === "");
check("another region keeps the parameter", m && evalFor("Other") === "?region=Other");
check("menu still has four links", (src.match(/<Link /g) || []).length === 4);
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
