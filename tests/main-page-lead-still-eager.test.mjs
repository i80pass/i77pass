#!/usr/bin/env node
// SPEED (Dec 9, 2026, 1:43 AM run; run: node tests/main-page-lead-still-eager.test.mjs).
// Live PageSpeed mobile on /i-77 (S-475): 84, LCP 3.66 s. The homepage strip
// sets priorityFirst, so its first still loads eager at high priority, but
// the /i-77 strip did not, so the first still there (the strip sits right
// under the verdict bar) waited for layout behind lazy loading.
// Fails before: the /i-77 strip has no priorityFirst. Passes after: it has
// it, CameraCard still turns it into eager plus fetchPriority high on the
// first card only, and the homepage keeps its own.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const page = readFileSync(join(root, "app/i-77/page.js"), "utf8");
const home = readFileSync(join(root, "app/page.js"), "utf8");
const strip = readFileSync(join(root, "components/CameraStrip.js"), "utf8");
// PARITY Dec 9: the img now lives in components/CamImg.js (error fallback); the card passes priority through.
const card = readFileSync(join(root, "components/CameraCard.js"), "utf8") + readFileSync(join(root, "components/CamImg.js"), "utf8");
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };
check("/i-77 strip asks for the eager lead still", /<CameraStrip[^>]*\bpriorityFirst\b/s.test(page));
check("homepage strip keeps priorityFirst", /<CameraStrip[^>]*\bpriorityFirst\b/s.test(home));
check("strip gives priority to its first card only", /priority=\{priorityFirst && i === 0\}/.test(strip));
check("card turns priority into eager and high", /loading=\{priority \? "eager" : "lazy"\}/.test(card) && /fetchPriority/.test(card));
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
