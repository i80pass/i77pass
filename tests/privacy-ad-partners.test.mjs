#!/usr/bin/env node
// i77pass (Dec 4, 2026, B-53). Run: node tests/privacy-ad-partners.test.mjs
// /privacy said "This site may also serve advertisements through
// Mediavine." No Mediavine code has ever loaded on i77pass; only Google
// AdSense does (layout.js, under the NEXT_PUBLIC_ADSENSE_ID gate). A
// false partner line is an accuracy error and an AdSense review risk
// (B-01); i80pass, idahopass and whitepasslive dropped the same line.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
function walk(dir, out = []) {
  for (const f of readdirSync(join(root, dir))) {
    const p = `${dir}/${f}`;
    if (statSync(join(root, p)).isDirectory()) walk(p, out);
    else if (/\.(js|jsx)$/.test(f)) out.push(p);
  }
  return out;
}
const code = [...walk("app"), ...walk("components")].filter((p) => p !== "app/privacy/page.js").map(read).join("\n");
const privacy = read("app/privacy/page.js");

const partners = [
  { name: "Google AdSense", loaded: /adsbygoogle|pagead2\.googlesyndication/.test(code), named: /Google AdSense/.test(privacy) },
  { name: "Ezoic", loaded: /ezojs\.com|ezoicanalytics|gatekeeperconsent/.test(code), named: /Ezoic/.test(privacy) },
  { name: "Mediavine", loaded: /mediavine/i.test(code), named: /Mediavine/i.test(privacy) },
  { name: "Raptive", loaded: /raptive|adthrive/i.test(code), named: /Raptive|AdThrive/i.test(privacy) },
  { name: "Monumetric", loaded: /monumetric/i.test(code), named: /Monumetric/i.test(privacy) },
  { name: "Resend", loaded: /api\.resend\.com/.test(code), named: /Resend/.test(privacy) },
];
for (const p of partners) {
  if (p.loaded) check(`${p.name} loads, so /privacy names it`, p.named);
  else check(`${p.name} does not load, so /privacy does not claim it`, !p.named);
}
check("Google ad cookies and the opt out explained", /uses cookies to/.test(privacy) && /adssettings\.google\.com/.test(privacy));
check("only partner stated", /only advertising partner/.test(privacy));
check("last updated date shown", /Last Updated: December 4, 2026/.test(privacy));
check("no em or en dash", !/[\u2013\u2014]/.test(privacy));

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
