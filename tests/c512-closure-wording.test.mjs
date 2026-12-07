// Fable audit C-512 I77-1 (Dec 7, 2026): VDOT full closure wordings
// must read as a full closure, a ramp word in a detour sentence must
// not cancel one, and a lane closure or a real ramp closure must not
// become a full closure.
import { register } from "node:module";
register("data:text/javascript," + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (/^\\.\\.?\\//.test(s) && !/\\.m?js$/.test(s)) return n(s + ".js", c); throw e; } }`));
const { buildEvent } = await import("../lib/feeds.js");
let failures = 0;
const check = (name, ok, detail = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`); if (!ok) failures++; };
const ev = (description) => buildEvent({ id: description.slice(0, 20), type: "Incident", label: "", description, milepost: 8, lat: 36.6 });
for (const d of [
  "I-77 north closed at mile marker 8. Traffic detoured off at the exit 8 ramp.",
  "All north lanes closed at mile marker 8.",
  "I-77 is closed in both directions at mile marker 4 due to dense fog.",
  "I-77 NB closed at mm 8.",
  "All travel lanes closed at mile marker 6.",
]) check(`full closure: ${d}`, ev(d).isFullClosure === true, JSON.stringify({ f: ev(d).isFullClosure }));
for (const d of [
  "I-77 north right lane closed at mile marker 8.",
  "Exit 8 off-ramp closed for paving.",
  "The south right shoulder is closed at mile marker 10.",
]) check(`not a full closure: ${d}`, ev(d).isFullClosure === false, JSON.stringify({ f: ev(d).isFullClosure }));
if (failures) { console.error(`${failures} failed`); process.exit(1); }
console.log("all C-512 I77 closure checks passed");
