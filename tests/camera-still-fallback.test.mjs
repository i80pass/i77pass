#!/usr/bin/env node
// PARITY (Dec 9, 2026, 10:28 AM run; run: node tests/camera-still-fallback.test.mjs).
// qa-tickets #26: on i40pass / and /pigeon-river-gorge every hot linked
// DriveNC still failed (net::ERR_CONNECTION_CLOSED) and each card showed
// a broken image icon with its alt text; i77pass uses the same card. Fails
// before: CameraCard and the camera page render a bare img with no error
// path. Passes after: both render through components/CamImg.js, a client
// component that swaps to the "Camera image unavailable" panel in the same
// 4:3 frame on error or when the still failed before hydration, and the
// lead still keeps eager loading at high priority.
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (...p) => readFileSync(join(root, ...p), "utf8");
let failures = 0;
const check = (n, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${n}`); if (!ok) failures++; };
const camImgPath = join(root, "components", "CamImg.js");
check("components/CamImg.js exists", existsSync(camImgPath));
if (existsSync(camImgPath)) {
  const s = readFileSync(camImgPath, "utf8");
  check("CamImg is a client component", /^"use client";/.test(s));
  check("swaps to the panel on error", /onError=\{\(\) => setFailed\(true\)\}/.test(s));
  check("catches a still that failed before hydration", /naturalWidth === 0/.test(s));
  check("panel keeps the 4:3 frame", /data-cam-unavailable className="w-full aspect-\[4\/3\]/.test(s));
  check("panel says Camera image unavailable and names the agency", /Camera image unavailable/.test(s) && /\{agency\} is not sending a picture/.test(s));
  check("lead still stays eager at high priority", /loading=\{priority \? "eager" : "lazy"\}/.test(s) && /fetchPriority=\{priority \? "high" : "auto"\}/.test(s));
}
const card = read("components", "CameraCard.js");
check("CameraCard renders through CamImg, no bare img", /<CamImg/.test(card) && !/<img\b/.test(card));
const page = read("app", "cameras", "[slug]", "page.js");
check("camera page renders through CamImg, no bare img", /<CamImg/.test(page) && !/<img\b/.test(page));
const site = JSON.parse(read("package.json")).name;
if (site === "i77pass") {
  check("i77pass camera alt text never says Interstate 40 (C-616)", !/Interstate 40/.test(card) && !/Interstate 40/.test(page) && /Interstate 77/.test(card));
}
if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
