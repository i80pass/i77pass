#!/usr/bin/env node
// /alerts build out for "is i-77 open" (GROWTH.md keyword queue 8, position 14).
// Dec 4, 2026, 7:43 PM run: the page had no answer to the search in its title
// or H1 and nothing of our own. It now leads with the question and carries our
// record from data/status-log.jsonl (lib/alerts-record.js): CLOSED and
// RESTRICTED counts per segment, labeled as history with its dates.
// Run: node tests/alerts-record.test.mjs
import { readFileSync, existsSync } from "node:fs";
let failures = 0;
const check = (n, ok, d = "") => { console.log(`${ok ? "PASS" : "FAIL"} ${n}${ok ? "" : `: ${d}`}`); if (!ok) failures++; };
const libUrl = new URL("../lib/alerts-record.js", import.meta.url);
check("lib/alerts-record.js exists", existsSync(libUrl));
if (existsSync(libUrl)) {
  const { summarizeLog, recordSentences } = await import(libUrl);
  const SEG = [{ slug: "a", name: "Seg A" }, { slug: "b", name: "Seg B" }];
  const E = (at, a, b) => ({ at, segments: { a, b } });
  check("no entries means no record", summarizeLog([], SEG) === null && recordSentences(null).length === 0);
  const sum = summarizeLog([E("2026-11-26T12:00:00Z", "RESTRICTED", "OPEN"), E("2026-11-25T12:00:00Z", "OPEN", "OPEN"),
    E("2026-11-27T12:00:00Z", "OPEN", "CLOSED"), E("2026-11-28T12:00:00Z", "RESTRICTED", "OPEN"), E("2026-11-29T12:00:00Z", "RESTRICTED", "STATUS UNAVAILABLE")], SEG);
  check("counts moves into each status, sorted by time", sum.restricted === 2 && sum.closed === 1 && sum.unavailable === 1, JSON.stringify(sum));
  check("baseline line is not a move", summarizeLog([E("2026-11-25T12:00:00Z", "RESTRICTED", "OPEN")], SEG).restricted === 0);
  const lines = recordSentences(sum).join(" ");
  check("closure count reported, never hidden", /logged CLOSED 1 time\./.test(lines), lines);
  check("labeled as history with dates", /^From our log, Nov 25, 2026 to Nov 29, 2026/.test(lines), lines);
  check("restricted per segment", /RESTRICTED 2 times: Seg A 2\./.test(lines), lines);
  const real = readFileSync(new URL("../data/status-log.jsonl", import.meta.url), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  const r = summarizeLog(real, [{ slug: "state-line-to-lambsburg", name: "x" }, { slug: "lambsburg-to-fancy-gap", name: "y" }, { slug: "fancy-gap-to-hillsville", name: "z" }]);
  check("real log summarizes", r && r.lines === real.length);
  check("no em or en dash in sentences", !/[\u2013\u2014]/.test(lines));
}
const page = readFileSync(new URL("../app/alerts/page.js", import.meta.url), "utf8");
check("title leads with the search", /title: "Is I-77 Open\? Alerts and Closures Today \| i77pass\.com"/.test(page));
check("H1 names the search", /Is I-77 Open\? Alerts and Closures\n/.test(page));
const desc = page.match(/description:\s*\n?\s*"([^"]+)"/)[1];
check(`description under 155, no question (${desc.length})`, desc.length < 155 && !desc.includes("?"));
check("record section and FAQ schema use the same faqs", /faqSchema\(faqs\)/.test(page) && /<FaqBlock faqs=\{faqs\}/.test(page));
check("no em or en dash in page", !/[\u2013\u2014]/.test(page));
console.log(failures ? `\n${failures} failing` : "\nall pass");
process.exit(failures ? 1 : 0);
