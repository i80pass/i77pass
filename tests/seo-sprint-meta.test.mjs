#!/usr/bin/env node
// SEO sprint D (Dec 10, 2026, C-706): titles that Google cut off and
// descriptions past 155 characters, on the pages Search Console shows
// demand for. Each page listed below keeps its title at 70 characters or
// less (site name included) and every literal description string at 155
// or less. Reads the page source; no build needed.
// Run: node tests/seo-sprint-meta.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const PAGES = ["app/mount-airy-to-hillsville/page.js", "app/restrictions/page.js", "app/about/page.js", "app/terms/page.js"];
for (const p of PAGES) {
  const s = readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
  const meta = s.slice(s.search(/export (const metadata|async function generateMetadata|function generateMetadata)/));
  const titles = [...meta.slice(0, 2500).matchAll(/title:\s*(?:[A-Z_]+\s*\?\s*"[^"]*"\s*:\s*)?"([^"]+)"/g)].map((m) => m[1]).filter((t) => !/^Live New York State/.test(t));
  check(`${p} has a title`, titles.length > 0);
  if (titles.length) check(`${p} title <= 70 (${titles[0].length})`, titles[0].length <= 70, titles[0]);
  const dIdx = meta.indexOf("description:");
  if (dIdx >= 0) {
    const block = meta.slice(dIdx, meta.indexOf("alternates", dIdx) > 0 ? meta.indexOf("alternates", dIdx) : dIdx + 900);
    const strs = [...block.matchAll(/"([^"]{40,})"/g)].map((m) => m[1]);
    for (const d of strs) check(`${p} description <= 155 (${d.length})`, d.length <= 155, d);
  }
  check(`${p} no em or en dash`, !/[\u2013\u2014]/.test(s));
}
// Template pages: the built title and description for every camera, segment
// and town page, rebuilt here from the same data and template strings.
const cams = JSON.parse(readFileSync(new URL("../lib/cameras.json", import.meta.url), "utf8"));
const cp = readFileSync(new URL("../app/cameras/[slug]/page.js", import.meta.url), "utf8");
check("camera title names the nearest town", /Webcam on I-77\$\{near\}/.test(cp) && (cp.match(/cameraTitle\(cam\)/g) || []).length >= 2);
for (const c of cams) {
  const place = c.location.replace(/^I-77 at /, "");
  const t = `${place} Webcam on I-77${c.nearestTown && c.nearestTownMiles <= 5 ? ` near ${c.nearestTown}` : ""} | i77pass.com`;
  check(`camera ${c.slug} title <= 70 (${t.length})`, t.length <= 70, t);
  const d = `${c.location} webcam${c.nearestTown ? ` near ${c.nearestTown}` : ""}, ${c.segmentName}. Live VDOT still via 511 Virginia with the segment's status.`;
  check(`camera ${c.slug} description <= 155 (${d.length})`, d.length <= 155, d);
}
check("camera description template is the one tested", cp.includes("${cam.segmentName}. Live VDOT still via 511 Virginia with the segment's status.`"));
const sp = readFileSync(new URL("../app/segments/[slug]/page.js", import.meta.url), "utf8");
check("segment description template is the one tested", sp.includes("const description = `Live I-77 conditions, closures, restrictions and webcams, ${seg.name}, Virginia mileposts ${seg.mpFrom} to ${seg.mpTo}, from VDOT via 511 Virginia.`"));
for (const [name, a, b] of [["North Carolina Line to Lambsburg", 0, 4.5], ["Lambsburg to Fancy Gap", 4.5, 9], ["Fancy Gap to Hillsville", 9, 15]]) {
  const d = `Live I-77 conditions, closures, restrictions and webcams, ${name}, Virginia mileposts ${a} to ${b}, from VDOT via 511 Virginia.`;
  check(`segment ${name} description <= 155 (${d.length})`, d.length <= 155, d);
}
const wp = readFileSync(new URL("../app/weather/[town]/page.js", import.meta.url), "utf8");
check("weather description template is the one tested", wp.includes("now, hourly and 7 days, with live I-77 status for ${getSegment(town.segmentSlug)?.name}.`"));
for (const t of ["Mount Airy", "Fancy Gap", "Hillsville", "Galax", "Cana"]) {
  const d = `National Weather Service forecast for ${t}: now, hourly and 7 days, with live I-77 status for North Carolina Line to Lambsburg.`;
  check(`weather ${t} description <= 155 (${d.length})`, d.length <= 155, d);
}
console.log(failures ? `\n${failures} failing` : "\nall pass");
process.exit(failures ? 1 : 0);
