#!/usr/bin/env node
// Dormant mode (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md).
// The site no longer shows a live road status, so it can never show
// I-77 open when VDOT has it closed. This test fails on the
// old code (force-dynamic pages, the verdict bar, VDOT 511 Virginia
// status reads in pages,
// live status APIs, an hourly logger that reads the feed) and passes
// on the dormant code. Plain node, PASS and FAIL lines, exit 1 on
// failure. Run: node tests/dormant-no-live-status.test.mjs

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, relative } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// Site settings: the official reports and the retired status APIs.
const OFFICIAL = "https://511.vdot.virginia.gov/";
const STATUS_APIS = ["app/api/conditions/route.js", "app/api/history/route.js", "app/api/feedcheck/route.js"];
const KEPT_APIS = ["app/api/cameras/route.js", "app/api/weather/route.js", "app/api/subscribe/route.js"];
const LOGGER = "scripts/log-status.mjs";
const STATUS_LOG = "data/status-log.jsonl";
const HISTORY_PAGE = "app/status-history/page.js";
// Agency status reads: the VDOT 511 Virginia data layer and the
// verdict sentences built from it.
const AGENCY_IMPORT = /from\s+["'](?:@\/lib\/(?:feeds|verdict)|\.\.?\/[^"']*(?:feeds|verdict))(?:\.js)?["']/;
const AGENCY_CALL = /\b(?:getCorridor|getSegmentStatus|directionSummary)\s*\(/;
// Live status pieces that are gone for good.
const LIVE_PIECES = /<(?:VerdictBar|SegmentRow|EventsList|StormAlerts|RoadConditionsCheck)\b|roadConditionSchema\(|corridorStatusSentence|liveStatusSentence/;

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${ok ? "" : `: ${detail}`}`);
  if (!ok) failures++;
}

function walk(dir) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p));
    else if (/\.(js|mjs|jsx)$/.test(name)) out.push(p);
  }
  return out;
}
const rel = (p) => relative(root, p);
const read = (p) => readFileSync(join(root, p), "utf8");

const appFiles = walk(join(root, "app"));
const pages = appFiles.filter((p) => /[\\/](page|layout)\.js$/.test(p));
const components = walk(join(root, "components"));
const surfaces = [...pages, ...components];

// 1. No page, component or layout reads the agency status feed.
const readers = surfaces.filter((p) => {
  const src = readFileSync(p, "utf8");
  return AGENCY_IMPORT.test(src) || AGENCY_CALL.test(src);
});
check("no page, component or layout imports or calls the VDOT status read", readers.length === 0, readers.map(rel).join(", "));

// 2. No live status pieces left on any page or component.
const live = surfaces.filter((p) => LIVE_PIECES.test(readFileSync(p, "utf8")));
check("no verdict bar, status rows, events list, storm alert form or live status sentence", live.length === 0, live.map(rel).join(", "));
const unavailable = surfaces.filter((p) => /STATUS UNAVAILABLE/.test(readFileSync(p, "utf8")));
check("no STATUS UNAVAILABLE text on any page or component", unavailable.length === 0, unavailable.map(rel).join(", "));

// 3. Pages are saved, not built per request.
const forced = pages.filter((p) => /export const dynamic\s*=\s*["']force-dynamic["']/.test(readFileSync(p, "utf8")));
check("no force-dynamic page under app/", forced.length === 0, forced.map(rel).join(", "));
const wasForced = ["app/page.js", "app/i-77/page.js", "app/fancy-gap/page.js", "app/mount-airy-to-hillsville/page.js", "app/alerts/page.js", "app/live-feed/page.js", "app/shutdown/page.js", "app/restrictions/page.js", "app/chains/page.js", "app/compare/page.js", "app/cameras/page.js", "app/status-history/page.js", "app/segments/[slug]/page.js", "app/cameras/[slug]/page.js", "app/weather/[town]/page.js", "app/widget/[segment]/page.js"];
for (const p of wasForced) {
  check(`${p} revalidates every 30 minutes`, /export const revalidate = 1800;/.test(read(p)), "no revalidate 1800");
}

// 4. The Check current conditions card: neutral, official links only.
const cardPath = "components/CheckConditions.js";
const card = existsSync(join(root, cardPath)) ? read(cardPath) : "";
check("components/CheckConditions.js exists", card.length > 0, "missing");
check("card heading reads Check current conditions", />Check current conditions</.test(card), "heading missing");
check("card sentence sends the driver to the official report", /check \$\{agency\}'s official report/.test(card) && /before you leave/.test(card), "sentence missing");
check("card takes its link from lib/site-config.js", /import \{ SITE \} from "@\/lib\/site-config"/.test(card) && /url: SITE\.officialSourceUrl/.test(card), "import missing");
const { SITE } = await import(pathToFileURL(join(root, "lib/site-config.js")).href);
check("card links 511 Virginia", SITE.officialSourceUrl === OFFICIAL && SITE.officialSourceName === "511 Virginia", SITE.officialSourceUrl);
check("card links open a new tab safely", /target="_blank"/.test(card) && /rel="noopener noreferrer"/.test(card), "target or rel missing");
check("card has no green, amber or red", !/(emerald|green|amber|yellow|red|rose)-\d/.test(card), "status color found");
const footer = read("components/Footer.js");
check("the card link is an official URL the footer already links", footer.includes(OFFICIAL), "not in Footer.js");

// 5. The card sits where the bar was on the homepage: after the H1, before the cameras.
const home = read("app/page.js");
const body = home.slice(home.indexOf("return ("));
const h1 = body.indexOf("<h1"), cc = body.indexOf("<CheckConditions"), cam = body.indexOf("<CameraStrip");
check("homepage imports the card", /import CheckConditions from "@\/components\/CheckConditions"/.test(home), "import missing");
check("homepage renders the card once, after the H1 and before the cameras", body.split("<CheckConditions").length - 1 === 1 && h1 > -1 && cc > h1 && cam > cc, `h1 ${h1}, card ${cc}, cameras ${cam}`);
for (const p of ["app/alerts/page.js", "app/live-feed/page.js", "app/chains/page.js", "app/shutdown/page.js", "app/restrictions/page.js", "app/i-77/page.js", "app/fancy-gap/page.js", "app/mount-airy-to-hillsville/page.js", "app/compare/page.js", "app/cameras/page.js", "app/segments/[slug]/page.js", "app/cameras/[slug]/page.js", "app/weather/[town]/page.js", "app/widget/[segment]/page.js"]) {
  check(`${p} renders the card`, /<CheckConditions\b/.test(read(p)), "card missing");
}

// 6. The status APIs answer 410 Gone, never cached, naming the official page.
for (const p of STATUS_APIS) {
  try {
    const mod = await import(pathToFileURL(join(root, p)).href);
    const res = await mod.GET(new Request("https://example.invalid/api"));
    const json = await res.json();
    check(`${p} answers 410`, res.status === 410, String(res.status));
    check(`${p} is no-store`, res.headers.get("cache-control") === "no-store", res.headers.get("cache-control"));
    check(`${p} names the official page`, json.retired === true && json.official === OFFICIAL, JSON.stringify(json));
  } catch (e) {
    check(`${p} loads and answers`, false, e.message);
  }
}
for (const p of KEPT_APIS) check(`${p} kept`, existsSync(join(root, p)), "missing");

// 7. The logger is a no-op: no feed read, no write, exit 0.
const logger = read(LOGGER);
check("logger reads no feed", !/fetch\(|https?:\/\//.test(logger) && !/import .*lib\//.test(logger), "feed read found");
const hash = () => (existsSync(join(root, STATUS_LOG)) ? createHash("sha256").update(readFileSync(join(root, STATUS_LOG))).digest("hex") : "none");
const before = hash();
const run = spawnSync(process.execPath, [join(root, LOGGER)], { env: { ...process.env }, encoding: "utf8" });
check("logger exits 0", run.status === 0, String(run.status));
check("logger prints the dormant line", run.stdout.trim() === "history unchanged (site dormant since Dec 11, 2026)", run.stdout.trim());
check("logger leaves the status log unchanged", hash() === before, "log changed");

// 8. The status history page is a dated archive.
const hist = read(HISTORY_PAGE);
check("status history says the record ends on December 11, 2026", /This record ends on December 11, 2026\. For current conditions, check/.test(hist.replace(/\s+/g, " ")), "line missing");
check("status history links 511 Virginia", /href=\{SITE\.officialSourceUrl\}/.test(hist), "link missing");
const alertsPage = read("app/alerts/page.js").replace(/\s+/g, " ");
check("record on /alerts says the record ends on December 11, 2026", /This record ends on December 11, 2026\. For current conditions, check/.test(alertsPage) && /href=\{SITE\.officialSourceUrl\}/.test(alertsPage), "line missing");
// Our own log is history: no visitor label reads STATUS UNAVAILABLE.
const { recordSentences, summarizeLog } = await import(pathToFileURL(join(root, "lib/alerts-record.js")).href);
const { segmentRecordSentences, spellLabel } = await import(pathToFileURL(join(root, "lib/segment-record.js")).href);
const fake = [{ at: "2026-12-01T10:00:00Z", segments: { a: "OPEN" } }, { at: "2026-12-01T11:00:00Z", segments: { a: "STATUS UNAVAILABLE" } }, { at: "2026-12-01T12:00:00Z", segments: { a: "OPEN" } }];
const histText = [...recordSentences(summarizeLog(fake, [{ slug: "a", name: "A" }])), ...segmentRecordSentences(fake, "A", "a"), spellLabel("STATUS UNAVAILABLE")].join(" ");
check("history sentences never print STATUS UNAVAILABLE", !/STATUS UNAVAILABLE/.test(histText), histText);

// 9. No em or en dash in any page, component or the card.
const dashed = surfaces.filter((p) => /[\u2013\u2014]/.test(readFileSync(p, "utf8")));
check("no em or en dash on any page or component", dashed.length === 0, dashed.map(rel).join(", "));

console.log(failures ? `\n${failures} failing` : "\nall pass");
process.exit(failures ? 1 : 0);
