#!/usr/bin/env node
// CONTENT (Dec 9, 2026, 12:43 PM run; run: node tests/c616-road-name.test.mjs).
// C-616: the town weather pages said each town rides a "segment of
// Interstate 40" and camera alt text said "webcam on Interstate 40",
// copied from the i40pass template. This site covers I-77. Fails before:
// "Interstate 40" appears in app/, components/ or lib/. Passes after.
// Detour mentions of I-40 (a real reroute) stay allowed.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : /\.(js|jsx|mjs|json)$/.test(f) ? [p] : [];
});
const hits = ["app", "components", "lib"].flatMap((d) => walk(join(root, d)))
  .filter((p) => /Interstate 40\b/.test(readFileSync(p, "utf8")));
check(`no "Interstate 40" in site code (found: ${hits.map((h) => h.slice(root.length + 1)).join(", ") || "none"})`, hits.length === 0);
const weather = readFileSync(join(root, "app", "weather", "[town]", "page.js"), "utf8");
check("town weather page names Interstate 77 for the segment", /segment of Interstate 77/.test(weather));
const card = readFileSync(join(root, "components", "CameraCard.js"), "utf8");
check("camera alt names Interstate 77", /webcam on Interstate 77/.test(card));
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
