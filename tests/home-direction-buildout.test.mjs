#!/usr/bin/env node
// Homepage build out for its own Search Console queries ("traffic on
// 77 south", "77 north", "i77 traffic cam", "i77 virginia"; Dec 5,
// 2026 pull). Checks the direction line fails closed, the camera
// lists come from the registry by VDOT's own side labels, and the
// homepage renders the section.
// Run: node tests/home-direction-buildout.test.mjs
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const dash = /[\u2013\u2014]/;

const libPath = join(root, "lib/home-direction.js");
check("lib/home-direction.js exists", existsSync(libPath));
const page = readFileSync(join(root, "app/page.js"), "utf8");
// Dormant mode (Tracy, Dec 11, 2026): the homepage no longer renders the
// live direction line; the camera lists and the FAQs stay.
check("homepage renders the direction section", page.includes("the cameras for each side") && !page.includes("{dirLine}"));
check("homepage renders both camera lists", page.includes("camGroups.north.map") && page.includes("camGroups.south.map"));
check("homepage FAQs include the direction FAQs", page.includes("...directionFaqs(camGroups)"));
check("no dash characters on the page", !dash.test(page));
check("removed claims stay out", !/2,506|no chain controls|does not require chains anywhere/i.test(page));

if (existsSync(libPath)) {
  const src = readFileSync(libPath, "utf8");
  check("no dash characters in the lib", !dash.test(src));
  check("removed claims stay out of the lib", !/2,506|no chain controls|does not require chains anywhere/i.test(src));
  const m = await import(pathToFileURL(libPath).href);
  const cams = JSON.parse(readFileSync(join(root, "lib/cameras.json"), "utf8"));
  const g = m.camerasByDirection(cams);
  check("every registry camera is in exactly one list", g.north.length + g.south.length + g.other.length === cams.length);
  check("northbound list labels match the registry", g.north.every((c) => c.direction === "Northbound"));
  check("southbound list labels match the registry", g.south.every((c) => c.direction === "Southbound"));
  check("northbound list climbs, southbound list descends",
    g.north.every((c, i) => i === 0 || c.milepost > g.north[i - 1].milepost) &&
    g.south.every((c, i) => i === 0 || c.milepost < g.south[i - 1].milepost));
  const failed = m.directionSummary({ ok: false, combined: { events: [] } });
  check("failed read never says clear", /unknown/.test(failed) && !/posts no events/.test(failed), failed);
  check("missing corridor never says clear", /unknown/.test(m.directionSummary(undefined)));
  check("answered read with no events says so", /posts no events/.test(m.directionSummary({ ok: true, combined: { events: [] } })));
  const mixed = m.directionSummary({ ok: true, combined: { events: [
    { direction: "Southbound", isFullClosure: true },
    { direction: "Southbound", isFullClosure: false },
    { direction: "", isFullClosure: false },
  ] } });
  check("counts each side and closures", /3 events/.test(mixed) && /2 southbound, 1 of them a closure/.test(mixed) && /1 with no direction named/.test(mixed) && !/northbound/.test(mixed), mixed);
  const faqs = m.directionFaqs(g);
  check("side FAQ sends the driver to 511 Virginia", /check 511 Virginia/i.test(faqs[0].a) && !/STATUS UNAVAILABLE/.test(faqs[0].a), faqs[0].a);
  check("camera FAQ counts match the registry", faqs[1].a.includes(`${g.north.length} cameras labelled Northbound`) && faqs[1].a.includes(`${g.south.length} labelled Southbound`));
  check("video FAQ count matches cameras with a stream", faqs[3].a.includes(`${cams.filter((c) => c.videoUrl).length} cameras`));
  const segs = readFileSync(join(root, "lib/segments.js"), "utf8");
  check("Exit 1, 8 and 14 are the segment junctions named", /mp: 1, note/.test(segs) && /mp: 8, note/.test(segs) && /mp: 14, note/.test(segs));
}

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
