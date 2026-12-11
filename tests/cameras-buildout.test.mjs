// i77pass /cameras build out (Dec 4, 2026, 8:43 PM run). Run:
// node tests/cameras-buildout.test.mjs
// STYLE.md 9.2: on a page with a verdict and cameras, the status bar and
// its stamp come first, then the webcams, nothing between. /cameras had
// no status bar, a status sentence and an intro paragraph above the
// grid, one ungrouped grid, a 199 character description and an
// unsourced line that a lagging camera "is itself information".
import { readFileSync } from "node:fs";
const page = readFileSync(new URL("../app/cameras/page.js", import.meta.url), "utf8");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
// Dormant mode (Tracy, Dec 11, 2026): the Check current conditions card
// takes the verdict bar's place; the page builds no status of its own.
const bar = page.indexOf("<CheckConditions");
const firstCard = page.indexOf("<CameraCard");
check("conditions card renders before the cameras", bar > 0 && firstCard > bar, `${bar} ${firstCard}`);
check("nothing but the card between H1 and cameras", bar > 0 && !/<p className="text-body-md/.test(page.slice(bar, firstCard)));
check("no live status built on the page (dormant)", !/based on the worst segment right now|getCorridor\(/.test(page));
check("cameras grouped by segment with mileposts", /CAMERA_GROUPS/.test(page) && /mileposts/.test(page));
const desc = (page.match(/description:\s*"([^"]+)"/) || [])[1] || "";
check("description under 155 characters", desc.length > 0 && desc.length < 155, String(desc.length));
check("H1 names the search", /I-77 Fancy Gap Cameras/.test(page));
check("no unsourced lag line", !/itself information/.test(page));
check("ad slot below the cameras", page.indexOf("<AdSlot") > firstCard);
check("no em or en dash", !/[\u2013\u2014]/.test(page));
if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
