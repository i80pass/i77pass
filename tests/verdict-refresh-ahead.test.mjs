#!/usr/bin/env node
// SPEED, Dec 10, 2026 (B-159; run: node tests/verdict-refresh-ahead.test.mjs).
// The strict VDOT verdict reads (incidents and work zones, minor
// incidents) are served from memory only inside a 60 second window; past
// it a render waits for a fresh pull, up to 8 seconds, before anything
// paints (PageSpeed mobile Dec 10: / LCP 2.9 s, /i-77 3.2 s). Refresh
// ahead: a good copy past 30 seconds starts the next pull in the
// background and the render answers at once.
// Fails before: no background pull starts inside the window. Passes
// after, and the fail closed rules hold:
//  - a copy is never served past its 60 second window;
//  - a failed refresh ahead leaves the good copy to expire on time, and
//    the render after that gets null (STATUS UNAVAILABLE);
//  - one pull per feed at a time.
// The real lib/feeds.js runs from a temp copy (import path given its
// extension, cachedFetch exported for the test), with fetch and the clock
// stubbed.
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync, rmSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { tmpdir } from "node:os";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };

const dir = mkdtempSync(join(tmpdir(), "feeds-ahead-"));
const src = readFileSync(join(root, "lib/feeds.js"), "utf8").replace('from "./segments";', 'from "./segments.mjs";');
writeFileSync(join(dir, "feeds.mjs"), `${src}\nexport { cachedFetch as __cachedFetch };\n`);
copyFileSync(join(root, "lib/segments.js"), join(dir, "segments.mjs"));

let now = 1_800_000_000_000;
const realNow = Date.now;
Date.now = () => now;
let calls = 0;
let mode = "ok";
const realError = console.error;
console.error = () => {};
globalThis.fetch = async () => {
  calls++;
  if (mode === "fail") return { ok: false, status: 404, json: async () => null };
  return { ok: true, status: 200, json: async () => ({ n: calls }) };
};
const settle = async () => { for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 0)); };
const URL_ = "https://511.vdot.virginia.gov/test-verdict-feed";
const opts = { ttl: 60_000, strict: true };

try {
  const m = await import(pathToFileURL(join(dir, "feeds.mjs")).href);
  const get = () => m.__cachedFetch(URL_, opts);

  const first = await get();
  check("first read pulls once", calls === 1 && first?.n === 1, `calls ${calls}`);

  now += 10_000;
  await get(); await settle();
  check("young copy (10 s) starts no pull", calls === 1, `calls ${calls}`);

  now += 25_000; // 35 s old, inside the 60 s window
  const atAhead = await get();
  check("copy past 30 s answers at once with the copy it has", atAhead?.n === 1);
  check("and starts one background pull", calls === 2, `calls ${calls}`);
  await get();
  check("a second render while it runs starts no other pull", calls === 2, `calls ${calls}`);
  await settle();
  const fresh = await get();
  check("the refreshed copy is served next", fresh?.n === 2, JSON.stringify(fresh));

  now += 35_000; // refreshed copy 35 s old
  mode = "fail";
  const keep = await get();
  await settle();
  check("failed refresh ahead: render still got the good copy", keep?.n === 2);
  check("failed refresh ahead was attempted", calls === 3, `calls ${calls}`);
  const stillGood = await get();
  check("failed refresh ahead does not throw away a copy inside its window", stillGood?.n === 2);
  now += 26_000; // 61 s old
  const expired = await get();
  check("past 60 s the copy is never served; a failed read gives null (STATUS UNAVAILABLE)", expired === null, JSON.stringify(expired));
} finally {
  Date.now = realNow;
  console.error = realError;
  rmSync(dir, { recursive: true, force: true });
}

if (failures) { console.log(`${failures} failing`); process.exit(1); }
console.log("all pass");
