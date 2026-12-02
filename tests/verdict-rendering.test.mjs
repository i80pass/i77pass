#!/usr/bin/env node
// Verdict rendering contract tests (run: node tests/verdict-rendering.test.mjs).
//
// Incident: 2026-12-01 18:28 PST, i77pass.com homepage served a
// cached ISR render stamped 3:45 PM PST asserting OPEN in the
// present tense for roughly three hours, including after VDOT
// posted a disabled vehicle incident at mile marker 3.3 (shoulder
// closed, delays expected) that the site's own /api/conditions
// classified RESTRICTED. The page-level ISR cache (export const
// revalidate) serves the last successful render indefinitely while
// revalidation fails, bypassing the fail-closed verdict layer in
// lib/feeds.js. Claude's ruling (urgent consult, 2026-12-01):
// verdict rendering stays on the request path; revert the homepage
// to force-dynamic and the agency fetch to no-store.
//
// These assertions pin that contract so the speed pattern cannot
// silently re-land on the verdict path:
//   1. app/page.js exports dynamic = "force-dynamic" and does NOT
//      export revalidate.
//   2. lib/feeds.js doFetch fetches agency data with
//      cache: "no-store" and never with a Next fetch-cache
//      revalidate window.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
function check(name, ok, detail) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}

const page = readFileSync(join(root, "app/page.js"), "utf8");
check(
  "homepage is force-dynamic",
  /export const dynamic = "force-dynamic";/.test(page),
  'app/page.js must export const dynamic = "force-dynamic"'
);
check(
  "homepage has no ISR revalidate export",
  !/export const revalidate/.test(page),
  "app/page.js must not export revalidate (ISR serves stale verdict renders)"
);

const feeds = readFileSync(join(root, "lib/feeds.js"), "utf8");
check(
  "agency fetch is no-store",
  /cache: "no-store"/.test(feeds),
  'lib/feeds.js doFetch must pass cache: "no-store" to fetch'
);
check(
  "agency fetch has no Next fetch-cache revalidate",
  !/next:\s*\{\s*revalidate/.test(feeds),
  "lib/feeds.js must not pass next: { revalidate } to the agency fetch"
);

if (failures) {
  console.error(`${failures} verdict rendering contract check(s) failed`);
  process.exit(1);
}
console.log("All verdict rendering contract checks passed");
