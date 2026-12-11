// /fancy-gap second pass (Dec 5, 2026, 3:43 AM run) for "i-77 fancy gap
// road conditions today": camera sides, the camera gap, exit by exit in
// each direction and how a VDOT span lands on the climb, all computed
// from lib/cameras.json and lib/segments.js. Also B-95: homepage fog and
// traffic lore out; and the statewide "no chain control system anywhere"
// claim on /i-77 and lib/segments.js out (B-99 class).
// Run: node tests/fancy-gap-climb-guide.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const fg = read("app/fancy-gap/page.js");
check("/fancy-gap renders the climb guide", /fancyGapGuide\(CAMERAS, SEGMENTS\)/.test(fg) && /guide\.sections/.test(fg) && /guide\.faqs/.test(fg));

let mod = null;
try { mod = await import("../lib/fancy-gap-guide.js"); } catch (e) { check("guide module loads", false, e.message); }
if (mod) {
  const cams = JSON.parse(read("lib/cameras.json"));
  const { SEGMENTS } = await import("../lib/segments.js");
  const f = mod.climbCameraFacts(cams);
  check("14 climb cameras from 0.1 to 8.7", f.count === 14 && f.first === 0.1 && f.last === 8.7, JSON.stringify(f));
  check("southbound side cameras 3.4 4.3 5.3 6.2", JSON.stringify(f.sb) === "[3.4,4.3,5.3,6.2]", JSON.stringify(f.sb));
  check("longest gap 0.6 to 1.9", f.gap.from === 0.6 && f.gap.to === 1.9 && f.gap.miles === 1.3, JSON.stringify(f.gap));
  const g = mod.fancyGapGuide(cams, SEGMENTS);
  const text = [...g.sections.flatMap((s) => [s.h, ...s.paras]), ...g.faqs.flatMap((q) => [q.q, q.a])].join(" ");
  check("southbound top read names 7.5 and 8.7", /highest southbound side camera on the climb is at milepost 6\.2/.test(text) && /mileposts 7\.5 and 8\.7/.test(text));
  check("rise computed from segment records", /a rise of about 1,400 feet/.test(text));
  // Dormant mode (Tracy, Dec 11, 2026): the page shows no status bar, so the
  // fail closed sentence now tells the driver to treat a missing report as unknown.
  check("fail closed sentence", /treat the road as unknown, not open/.test(text) && !/STATUS UNAVAILABLE/.test(text));
  const words = text.split(/\s+/).filter(Boolean);
  const distinct = new Set(words.map((w) => w.toLowerCase().replace(/[^a-z0-9.,]/g, "")));
  check("at least 300 new words", words.length >= 300, String(words.length));
  console.log(`guide words ${words.length}, distinct ${distinct.size}`);
  check("no em or en dash", !new RegExp("[" + String.fromCharCode(0x2013, 0x2014) + "]").test(text + read("lib/fancy-gap-guide.js")));
  check("empty registry gives no copy", mod.fancyGapGuide([], SEGMENTS).sections.length === 0);
}

// B-95: homepage fog and traffic lore out
const home = read("app/page.js").replace(/\s+/g, " ");
for (const re of [/does not follow the calendar/i, /Most interstates only need checking/i, /main line between the Midwest/i, /Ohio and Cleveland traffic/i, /the habit writes itself/i]) {
  check(`homepage: no unsourced line ${re}`, !re.test(home));
}
check("homepage keeps the sourced 2013 fact", /95 vehicles were involved in 17/.test(home));
// B-99 class: no statewide chain claim
const i77 = read("app/i-77/page.js") + read("lib/segments.js");
check("no statewide chain system claim", !/anywhere else/i.test(i77) && !/Virginia (runs|has) no chain control system/i.test(i77));
if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
