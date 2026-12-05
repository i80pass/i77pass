#!/usr/bin/env node
// Descriptions within STYLE.md 10 on pages Google is about to meet
// (Dec 5, 2026, CONTENT track): under 155 characters, no questions.
// /chains, /shutdown and /live-feed were unknown to Google (URL
// Inspection, Dec 5) and ran 192 to 222 characters, two opening with
// a question; /mount-airy-to-hillsville (11 impressions at 7.7) ran 188.
// Run: node tests/meta-descriptions-style10.test.mjs
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const DASH = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");

for (const page of ["live-feed", "shutdown", "chains", "mount-airy-to-hillsville"]) {
  const src = readFileSync(join(root, `app/${page}/page.js`), "utf8");
  const desc = src.match(/export const metadata = \{\s*title:\s*"[^"]*",\s*description:\s*"([^"]*)"/)?.[1] || "";
  check(`/${page} description present`, desc.length > 0);
  check(`/${page} description under 155 characters`, desc.length < 155, `${desc.length}`);
  check(`/${page} description is not a question`, !desc.includes("?"), desc);
  check(`/${page} no em or en dash`, !DASH.test(src));
}

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
