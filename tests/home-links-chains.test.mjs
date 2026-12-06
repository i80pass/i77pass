#!/usr/bin/env node
// Dec 5, 2026 (CONTENT 8:43 PM run): /chains was linked only from the
// header menu and Google reported it "URL is unknown to Google". The
// homepage chain tier paragraph now links it in the body.
// Run: node tests/home-links-chains.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
function check(name, ok, detail = "") { console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`); if (!ok) failures++; }
const home = readFileSync(new URL("../app/page.js", import.meta.url), "utf8");
check("homepage body links /chains", /<Link href="\/chains" [^>]*>I-77 chain control page<\/Link>/.test(home));
check("still says no chain tier is made up", /never makes one up/.test(home));
check("no dash characters", !/[\u2013\u2014]/.test(home));
console.log(failures ? `${failures} FAIL` : "all pass");
process.exit(failures ? 1 : 0);
