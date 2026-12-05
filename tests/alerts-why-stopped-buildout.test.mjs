// /alerts build out for "why is traffic stopped on i-77 south today"
// and "i77 closed" (GSC 2026-12-05, positions 9.8 to 56), plus the
// unsourced "Virginia has no chain controls" FAQ answer removed (same
// claim B-99 took off /chains).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../app/alerts/page.js", import.meta.url), "utf8");

test("alerts page explains why traffic stops, segment by segment", () => {
  assert.match(src, /Why traffic stops on I-77 today, and how to read it here/);
  assert.match(src, /Mileposts 4\.5 to 9 are the\s+Lambsburg to Fancy Gap climb/);
  assert.match(src, /A ramp closure\s+counts as a restriction/);
  assert.match(src, /href="\/live-feed"/);
  assert.match(src, /href="\/compare"/);
});

test("alerts FAQ answers the stopped traffic and lane closure questions", () => {
  assert.match(src, /q: "Why is traffic stopped on I-77 south today\?"/);
  assert.match(src, /q: "Does a closed lane mean I-77 is closed\?"/);
});

test("alerts page makes no unsourced chain control claim", () => {
  assert.ok(!/Virginia has no chain controls/.test(src));
  assert.ok(!new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]").test(src));
});
