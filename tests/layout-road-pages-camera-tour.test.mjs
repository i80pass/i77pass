// PARITY road pages (Dec 10, 2026): every pass, route and highway page
// follows the i80pass homepage order, H1, status bar, stamp, the page's
// webcams, then the Camera Tour, then the first ad (Tracy's Dec 9 rule
// that every page looks like i80pass). For each template below this
// reads the source from the page's "return (" on and checks: exactly
// one <CameraTour; it comes after the last camera component that sits
// before the first <AdSlot (or before the first non camera section
// named in "until" when the page has no ad); and it comes before that
// AdSlot or section. Plain node, PASS and FAIL lines, exit 1 on failure.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// file: the template; cams: the camera component tags on that page;
// until: the first non camera block, used only when the page has no ad.
const TEMPLATES = [
  { file: "app/fancy-gap/page.js", cams: ["CameraStrip"] },
  { file: "app/i-77/page.js", cams: ["CameraStrip"] },
  { file: "app/mount-airy-to-hillsville/page.js", cams: ["CameraStrip"] },
  { file: "app/segments/[slug]/page.js", cams: ["CameraStrip"] },
];

let failed = 0;
function check(name, ok, detail = "") {
  if (ok) console.log(`PASS ${name}`);
  else {
    failed++;
    console.log(`FAIL ${name}${detail ? ` (${detail})` : ""}`);
  }
}

for (const t of TEMPLATES) {
  const full = readFileSync(join(root, t.file), "utf8");
  const h1 = full.indexOf("<h1");
  const start = h1 >= 0 ? full.lastIndexOf("return (", h1) : full.indexOf("return (");
  const src = start >= 0 ? full.slice(start) : full;
  const tours = src.split("<CameraTour").length - 1;
  check(`${t.file}: exactly one <CameraTour`, tours === 1, `found ${tours}`);

  const stopTag = t.until || "<AdSlot";
  const stop = src.indexOf(stopTag);
  check(`${t.file}: ${stopTag} found`, stop >= 0);
  if (stop < 0) continue;

  let lastCam = -1;
  for (const tag of t.cams) {
    let i = src.indexOf(`<${tag}`);
    while (i >= 0 && i < stop) {
      // <CameraTour is the tour itself, not a camera block.
      if (!src.startsWith("<CameraTour", i) && i > lastCam) lastCam = i;
      i = src.indexOf(`<${tag}`, i + 1);
    }
  }
  check(`${t.file}: a camera block sits before ${stopTag}`, lastCam >= 0);
  const tour = src.indexOf("<CameraTour");
  check(`${t.file}: CameraTour comes after the last camera block`, tour > lastCam && lastCam >= 0);
  check(`${t.file}: CameraTour comes before ${stopTag}`, tour >= 0 && tour < stop);
}

const tourSrc = readFileSync(join(root, "components/CameraTour.js"), "utf8");
check("CameraTour renders nothing under 2 cameras", /length\s*<\s*2\)\s*return null/.test(tourSrc));

if (failed) {
  console.log(`${failed} check(s) failed`);
  process.exit(1);
}
console.log("All road page Camera Tour checks passed");
