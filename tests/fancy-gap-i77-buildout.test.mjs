// Build outs, Dec 4, 2026, 10:43 PM run: "fancy gap road conditions"
// (/fancy-gap) and "i-77 virginia road conditions" (/i-77). Both pages
// now carry our own log from data/status-log.jsonl, titles and H1s for
// their searches, and sourced copy only: the unsourced fog lore,
// "about 610 miles", Midwest traffic lore, seasons lore and detour
// "usually the better play" lines are out (STYLE.md 2 and 4).
// Run: node tests/fancy-gap-i77-buildout.test.mjs
import { readFileSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const fg = read("app/fancy-gap/page.js");
const i77 = read("app/i-77/page.js");
const titleOf = (s) => (s.match(/title: "([^"]+)",\n\s+description/) || [])[1] || "";
const descOf = (s) => (s.match(/description:\n\s+"([^"]+)"/) || [])[1] || "";

check("/fancy-gap title names the search", titleOf(fg) === "Fancy Gap Road Conditions on I-77 Today | i77pass.com", titleOf(fg));
check("/fancy-gap title within 60", titleOf(fg).length <= 60);
check("/fancy-gap description within 155", descOf(fg).length > 0 && descOf(fg).length <= 155, String(descOf(fg).length));
check("/fancy-gap carries our log section", /Our record for the Fancy Gap climb/.test(fg) && /segmentRecordSentences\(log\.entries/.test(fg));
// Dormant mode (Tracy, Dec 11, 2026): the log is a dated archive and the
// card takes the verdict bar's place.
check("/fancy-gap log FAQ labeled as history", /This is history from our own log of the VDOT feed, which ended on December 11, 2026/.test(fg));
check("/fancy-gap camera count from the registry", /VDOT lists \$\{climbCameras\.length\} cameras/.test(fg));
check("/fancy-gap conditions card before cameras", fg.indexOf("<CheckConditions") > 0 && fg.indexOf("<CheckConditions") < fg.indexOf("<CameraStrip"));

check("/i-77 title names the search", titleOf(i77) === "I-77 Virginia Road Conditions Today | i77pass.com", titleOf(i77));
check("/i-77 description within 155", descOf(i77).length > 0 && descOf(i77).length <= 155, String(descOf(i77).length));
check("/i-77 H1 matches", />\s*I-77 Virginia Road Conditions\s*<\/h1>/.test(i77));
check("/i-77 carries our log section", /Our log for I-77 in Virginia/.test(i77) && /summarizeLog\(log\.entries, SEGMENTS\)/.test(i77));
check("/i-77 segment table from records and registry", /I-77 in Virginia, mile by mile/.test(i77) && /camerasForSegment\(s\.key\)\.length/.test(i77));
check("/i-77 conditions card before cameras", i77.indexOf("<CheckConditions") > 0 && i77.indexOf("<CheckConditions") < i77.indexOf("<CameraStrip"));

const both = (fg + " " + i77).replace(/\s+/g, " ");
for (const re of [/610 miles/i, /fog bank's home territory/i, /hyper local/i, /engineers concluded/i, /snowbird/i, /Michigan/i, /usually the better play/i,
  /no off season/i, /thirty seconds/i, /standing pattern/i, /fog does not always generate/i, /wrong most of the time/i, /honest mountain interstate/i,
  /strand so much traffic/i, /since long before the interstate/i, /live fog status/i, /December 2022/i, /different species/i]) {
  check(`no unsourced claim ${re}`, !re.test(both));
}
check("no em or en dash", !/[\u2013\u2014]/.test(both));

const { segmentRecordSentences } = await import("../lib/segment-record.js");
const { summarizeLog, recordSentences } = await import("../lib/alerts-record.js");
const { SEGMENTS } = await import("../lib/segments.js");
const entries = readFileSync(new URL("../data/status-log.jsonl", import.meta.url), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const lines = segmentRecordSentences(entries, SEGMENTS[0].name, SEGMENTS[0].slug);
check("log yields record sentences for the climb", lines.length >= 3 && /^From our log/.test(lines[0]), JSON.stringify(lines));
const corridorLines = recordSentences(summarizeLog(entries, SEGMENTS));
check("log yields corridor sentences for /i-77", corridorLines.length >= 1 && !corridorLines.join(" ").match(/\bis (open|closed)\b/i), JSON.stringify(corridorLines));
if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log("\nAll checks passed");
