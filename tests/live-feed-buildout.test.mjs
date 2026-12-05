#!/usr/bin/env node
// /live-feed build out (Dec 5, 2026, 12:43 AM run). Target: "I-77
// Fancy Gap cameras" and "I-77 live camera feed", not yet answered on
// the site with camera counts, gaps and direction labels. Every camera
// fact comes from lib/cameras.json (VDOT registry snapshot: mileposts,
// direction labels, miles between frames); elevations from
// lib/segments.js labels; the 10 minute image bucket from
// components/CameraCard.js.
// Run: node tests/live-feed-buildout.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const rd = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const page = rd("app/live-feed/page.js").replace(/\s+/g, " ");
const cams = JSON.parse(rd("lib/cameras.json"));
const qs = [...page.matchAll(/q: "([^"]+)"/g)].map((m) => m[1]);
check("at least 6 driver questions", qs.length >= 6, `${qs.length}`);
const seg = (k) => cams.filter((c) => c.segment === k);
check("22 cameras, 7, 7 and 8 by segment", cams.length === 22 && seg(1).length === 7 && seg(2).length === 7 && seg(3).length === 8 && /Twenty two/.test(page) && /seven from the state line to Lambsburg, seven on the climb/.test(page) && /eight on the plateau/.test(page));
const dir = (d) => cams.filter((c) => c.direction === d).length;
check("direction labels 11, 9, 1 median, 1 blank", dir("Northbound") === 11 && dir("Southbound") === 9 && dir("Median") === 1 && cams.filter((c) => !c.direction).length === 1 && /11 northbound, 9 southbound/.test(page));
check("climb frames MP 4.9 to 8.7, five northbound", seg(2)[0].milepost === 4.9 && seg(2).at(-1).milepost === 8.7 && seg(2).filter((c) => c.direction === "Northbound").length === 5 && /milepost 4\.9 and milepost 8\.7/.test(page));
check("plateau: five of eight southbound", seg(3).filter((c) => c.direction === "Southbound").length === 5 && /five of the eight/.test(page));
const gaps = cams.map((c) => c.nextMiles).filter((x) => x != null);
check("widest gap 1.3 miles, twice", Math.max(...gaps) === 1.3 && gaps.filter((g) => g === 1.3).length === 2 && /widest are 1\.3 miles/.test(page));
const a = cams.find((c) => c.milepost === 3.3), b = cams.find((c) => c.milepost === 3.4);
check("MP 3.3 northbound and 3.4 southbound", a.direction === "Northbound" && b.direction === "Southbound" && /mileposts 3\.3 and 3\.4/.test(page));
check("10 minute bucket matches CameraCard", /600_000/.test(rd("components/CameraCard.js")) && /every 10 minutes/.test(page));
const links = ["/cameras", "/fancy-gap", "/alerts", "/restrictions"].filter((h) => page.includes(`href="${h}"`));
check("links to 4 related pages", links.length === 4, links.join(","));
check("no em or en dash", !/[\u2013\u2014]/.test(page));
console.log(failures ? `\n${failures} failing` : "\nall pass");
process.exit(failures ? 1 : 0);
