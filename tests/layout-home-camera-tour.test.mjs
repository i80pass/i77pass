#!/usr/bin/env node
// PARITY homepage (Tracy, Dec 9, 2026: every page looks like i80pass).
// The i80pass homepage shows a Camera Tour box under its webcams and
// before the first ad. This homepage lacked it. Checks the homepage
// order: H1, verdict bar, camera strip(s), one Camera Tour after the
// last camera strip and before the belowCameras ad, StormAlerts after
// that ad; and that the tour component carries the i80pass labels.
// Run: node tests/layout-home-camera-tour.test.mjs
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const src = readFileSync(join(root, "app", "page.js"), "utf8");
const body = src.slice(src.lastIndexOf("return (\n    <"));
const at = (re) => { const m = body.match(re); return m ? m.index : -1; };
const lastAt = (re) => { let i = -1; for (const m of body.matchAll(re)) i = m.index; return i; };
const h1 = at(/<h1[\s>]/);
// Dormant mode (Tracy, Dec 11, 2026): the Check current conditions card
// takes the verdict bar's place and the storm alert signup is gone.
const verdict = at(/<CheckConditions\b/);
const firstCam = at(/<CameraStrip\b/);
const lastCam = lastAt(/<CameraStrip\b/g);
const tours = body.split("<CameraTour").length - 1;
const tour = at(/<CameraTour\b/);
const ad = at(/<AdSlot slot="belowCameras"/);
check("H1 before the conditions card", h1 > -1 && verdict > h1, `h1 ${h1}, verdict ${verdict}`);
check("conditions card before the first camera strip", verdict > -1 && firstCam > verdict, `verdict ${verdict}, camera ${firstCam}`);
check("exactly one CameraTour", tours === 1, `count ${tours}`);
check("CameraTour after the last camera strip", tour > -1 && tour > lastCam, `tour ${tour}, last camera ${lastCam}`);
check("CameraTour before the belowCameras ad", tour > -1 && ad > tour, `tour ${tour}, ad ${ad}`);
check("no storm alert signup (dormant)", !/<StormAlerts\b/.test(body), "StormAlerts still rendered");
const compPath = join(root, "components", "CameraTour.js");
const comp = existsSync(compPath) ? readFileSync(compPath, "utf8") : "";
check("components/CameraTour.js exists", comp.length > 0, "missing");
for (const s of ["Camera Tour", "Previous camera", "Next camera", " of "]) {
  check(`CameraTour carries "${s}"`, comp.includes(s), "missing");
}
check("CameraTour is a client component", /^["']use client["']/.test(comp), "no use client");
check("CameraTour never uses next/image for live stills", !/from ["']next\/image["']/.test(comp), "next/image");
check("CameraTour renders nothing under 2 cameras", /length < 2\)\s*return null/.test(comp), "no guard");
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all passing");
