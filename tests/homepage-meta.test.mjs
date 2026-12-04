#!/usr/bin/env node
// Homepage title and description within STYLE.md 10 (Dec 4, 2026).
// Run: node tests/homepage-meta.test.mjs
// i77pass: the description opened with a question and ran 197 characters
// (S-80 #5: page one at 8.2 but losing the click). mammothpass: the title
// ran 103 characters and the description 209.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };

const page = readFileSync(join(root, "app/page.js"), "utf8");
const title = page.match(/export const metadata = \{\s*title:\s*"([^"]*)"/)?.[1] || "";
const desc = page.match(/export const metadata = \{[\s\S]*?description:\s*"([^"]*)"/)?.[1] || "";
const bare = title.replace(/ \| [a-z0-9]+\.com$/, "");
check("title names the road conditions search", /Road Conditions/.test(title), title);
check("title before the site name at most 60 characters", bare.length <= 60, `${bare.length}`);
check("description under 155 characters", desc.length > 0 && desc.length < 155, `${desc.length}`);
check("description is not a question and starts with Live", !desc.includes("?") && /^Live /.test(desc), desc);
check("description says road conditions", /road conditions/i.test(desc));
check("no em or en dash", !/[\u2013\u2014]/.test(page));

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
