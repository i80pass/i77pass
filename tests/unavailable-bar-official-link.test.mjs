#!/usr/bin/env node
// SAFETY, Dec 11, 2026 (Tracy's stale data safety plan, Dec 10; run:
// node tests/unavailable-bar-official-link.test.mjs). When the verdict
// bar shows STATUS UNAVAILABLE it must carry a link to the official
// agency page ("Check 511 Virginia for the official status"), not only name
// the agency. VerdictBar is the bar on every page that has one.
// Fails before: the bar has no link. Passes after: the link is in the
// unavailable branch only, opens in a new tab, and points at the
// official address the footer already links.

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}
const read = (p) => (existsSync(join(root, p)) ? readFileSync(join(root, p), "utf8") : "");
const DASHES = new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]");

const bar = read("components/VerdictBar.js");
const config = read("lib/site-config.js");
const footer = read("components/Footer.js");

check("site config names 511 Virginia", /officialSourceName:\s*"511 Virginia"/.test(config));
check("site config official url is https://511.vdot.virginia.gov/", config.includes('officialSourceUrl: "https://511.vdot.virginia.gov/"'));
check("footer links the same official url", footer.includes("https://511.vdot.virginia.gov/"));

check("VerdictBar imports SITE", /import\s*\{\s*SITE\s*\}\s*from\s*"@\/lib\/site-config"/.test(bar), "no import");
check("unavailable flag is the STATUS UNAVAILABLE word only", /const unavailable = seg\.statusWord === "STATUS UNAVAILABLE";/.test(bar), "no flag");

// The link block must sit inside the unavailable branch.
const branch = bar.match(/\{unavailable && \(([\s\S]*?)\n\s*\)\}/);
check("link block is gated on unavailable", !!branch, "no {unavailable && (...)} block");
const inner = branch ? branch[1] : "";
check("anchor href is the official url", /<a\s+href=\{SITE\.officialSourceUrl\}/.test(inner), "no href");
check("anchor opens a new tab safely", /target="_blank"\s+rel="noopener noreferrer"/.test(inner), "missing target or rel");
check("anchor text says for the official status", /Check \{SITE\.officialSourceName\} for the official status/.test(inner), "wording missing");
check("anchor reuses the status line style with underline", /text-white\/80 font-semibold text-sm mt-1/.test(inner) && /className="underline/.test(inner), "style");
check("no official link outside the unavailable branch", (bar.match(/officialSourceUrl/g) || []).length === 1, "extra link");
check("link sits directly under the status line", /\{seg\.statusLine\}<\/p>\s*\{unavailable && \(/.test(bar), "not under the status line");
check("VerdictBar has no dash characters", !DASHES.test(bar));

console.log(failures ? `\n${failures} FAILED` : "\nALL PASS");
process.exit(failures ? 1 : 0);
