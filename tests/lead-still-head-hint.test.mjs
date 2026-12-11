#!/usr/bin/env node
// SPEED, Dec 9, 2026 (PageSpeed mobile Dec 9, S-489: /i-77 87, LCP 3.60 s).
// The hero strip's lead still is preloaded from the document head before
// the live reads, on the homepage and /i-77, with the card's own URL.
// Checks: the helper, its callers (before any await), that it reads no
// feed, and that the strip, the verdict bar and their order are unchanged.
// Run: node tests/lead-still-head-hint.test.mjs
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : "");
const strip = (s) => s.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
let failures = 0;
function check(name, ok) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) failures++; }

const hint = strip(read("lib/lead-still-hint.js"));
check("lib/lead-still-hint.js exists", hint.length > 0);
check("hint preloads as a high priority image", /preload\(src, \{ as: "image", fetchPriority: "high" \}\)/.test(hint));
check("hint uses the card's own URL rule (cameraSrc)", /import \{ cameraSrc \} from "@\/components\/CameraCard"/.test(hint) && /cameraSrc\(cam\)/.test(hint));
check("hint reads no feed and no verdict", !/getCorridor|feeds|verdict|await/.test(hint));

const layout = strip(read("app/i-77/layout.js"));
check("/i-77 layout hints CAMERAS[0], the strip's first card", /hintLeadStill\(CAMERAS\[0\]\)/.test(layout));
check("/i-77 layout awaits nothing and renders only its children", !/async|await/.test(layout) && /return children;\s*\}\s*$/.test(layout));
const i77 = strip(read("app/i-77/page.js"));
check("/i-77 strip still leads with CAMERAS and priorityFirst", /<CameraStrip\s+cameras=\{CAMERAS\}\s+priorityFirst/.test(i77));
// Dormant mode (Tracy, Dec 11, 2026): the conditions card replaced the verdict bar.
check("/i-77 conditions card still above the cameras", i77.indexOf("<CheckConditions") > 0 && i77.indexOf("<CameraStrip") > i77.indexOf("<CheckConditions"));

const home = strip(read("app/page.js"));
const body = home.slice(home.indexOf("export default async function HomePage"));
const hintAt = body.indexOf("hintLeadStill(camerasForSegment(2)[0]);");
const awaitAt = body.indexOf("await ");
check("homepage hints the climb strip's first camera before its first await", hintAt > 0 && awaitAt > hintAt);
check("homepage strip still leads with climbCameras and priorityFirst", /const climbCameras = camerasForSegment\(2\);/.test(body) && /<CameraStrip\s+cameras=\{climbCameras\}\s+priorityFirst/.test(body));

// PARITY Dec 9: the img now lives in components/CamImg.js (error fallback); the card passes priority through.
const card = read("components/CameraCard.js") + read("components/CamImg.js");
check("card URL rule unchanged (10 minute bucket)", /const bucket = Math\.floor\(Date\.now\(\) \/ 600_000\);\s*return `\$\{cam\.imageUrl\}\?v=\$\{bucket\}`;/.test(card));
check("first card still eager and high priority", /loading=\{priority \? "eager" : "lazy"\}/.test(card) && /fetchPriority=\{priority \? "high" : "auto"\}/.test(card));

console.log(failures ? `\n${failures} FAILED` : "\nALL PASS");
process.exit(failures ? 1 : 0);
