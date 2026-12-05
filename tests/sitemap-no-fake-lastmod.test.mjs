#!/usr/bin/env node
// Sitemap carries no lastModified stamped with the generation time
// (Dec 5, 2026, CONTENT track). Every URL claimed "modified now" on
// every read; Google ignores a lastmod that is never accurate, and
// 40 of the 48 URLs were still unknown to Google (URL Inspection,
// OpenSEO, Dec 5). Run: node tests/sitemap-no-fake-lastmod.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };

const src = readFileSync(join(root, "app/sitemap.js"), "utf8");
const code = src.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
check("no lastModified field in any entry", !/lastModified\s*:/.test(code));
check("no generation time stamp", !/new Date\(\)/.test(code));
for (const p of ["/i-77", "/fancy-gap", "/chains", "/alerts", "/cameras", "/live-feed"]) {
  check(`sitemap still lists ${p}`, src.includes(`"${p}"`));
}
check("segments, towns and cameras still listed", /SEGMENTS/.test(code) && /TOWNS/.test(code) && /CAMERAS/.test(code));
check("www base URL", /SITE\.baseUrl/.test(code));
check("no em or en dash", !new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]").test(src));

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
