// B-107: the Hillsville elevation (2,506 ft) has no source in the repo.
// It must not render on segment rows, /compare, /partner, /i-77 or /weather.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

test("segment registry carries no Hillsville elevation figure", () => {
  const s = read("lib/segments.js");
  assert.ok(!/2506|2,506|2,500 to 2,800/.test(s));
  assert.match(s, /elevToLabel: "Hillsville",/);
  assert.match(s, /elevToFt: null,/);
});

test("towns registry carries no Hillsville elevation figure", () => {
  assert.ok(!/2506|2,506/.test(read("lib/towns.js")));
});

test("pages that print elevations handle a missing figure", () => {
  assert.match(read("app/compare/page.js"), /meta\.elevToFt != null/);
  assert.match(read("app/i-77/page.js"), /s\.elevToFt != null/);
  assert.match(read("app/weather/[town]/page.js"), /town\.elevationLabel \?/);
  assert.ok(!/2,500 to 2,800/.test(read("app/chains/page.js")));
});
