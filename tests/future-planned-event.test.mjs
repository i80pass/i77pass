#!/usr/bin/env node
// Rule 2 regression (S-593, Dec 10, 2026): a planned VDOT record whose
// window has not opened must not drive a verdict; once it opens it must.
// Run: node tests/future-planned-event.test.mjs. Header below kept from
// tests/verdict.test.mjs for the resolve hook.
//
// Each scenario runs in a child process so the module level feed
// cache in lib/feeds.js starts empty. The VDOT datasets are
// stubbed at globalThis.fetch; no network is touched.
//
// Scenarios:
//   congestion  An in corridor VDOT incident whose text carries no
//               lane closure, weather, or restriction keyword (a
//               congestion and delay posting of the kind VDOT ran
//               on I-77 on Nov 29, 2026) must still render the
//               segment RESTRICTED, never OPEN. VDOT posting an
//               incident on the corridor is a restriction posting.
//   failclosed  When the incidents dataset cannot be read at all,
//               the corridor must render STATUS UNAVAILABLE,
//               never a verdict built on a failed read.
//   clear       With both datasets answering and no I-77 events,
//               the corridor renders OPEN (the fix must not turn
//               an honestly empty road into a restriction).

import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { register } from "node:module";

// lib/feeds.js imports "./segments" without an extension (Next.js
// resolves that at build time; plain Node does not). Register a
// tiny resolve hook that appends .js to extensionless relative
// imports so the data layer can be exercised directly.
register(
  "data:text/javascript," +
    encodeURIComponent(`
      import { existsSync } from "node:fs";
      import { fileURLToPath } from "node:url";
      export async function resolve(specifier, context, next) {
        if ((specifier.startsWith("./") || specifier.startsWith("../")) && !/\\.[a-z]+$/.test(specifier)) {
          const withExt = specifier + ".js";
          try {
            const p = fileURLToPath(new URL(withExt, context.parentURL));
            if (existsSync(p)) return next(withExt, context);
          } catch {}
        }
        return next(specifier, context);
      }
    `)
);

const SELF = fileURLToPath(import.meta.url);
const EVENTS_URL =
  "https://data.511-atis-ttrip-prod.iteriscloud.com/datasets/icons/incidents_wz.json";
const MINOR_URL =
  "https://data.511-atis-ttrip-prod.iteriscloud.com/datasets/incidentUnfiltered/minor_incidents.geojson";

// S-593 (Dec 10, 2026), the VDOT record behind the live i77pass
// RESTRICTED on all three segments, verbatim.
const S593 = {
  id: "WZSW4703416-12032026-2",
  route: "I-77N",
  mrm: "0 to 24",
  location: "I-77N from MM 0 to 24",
  coords1: [-80.744742, 36.561646],
  coords2: [-80.858619, 36.844707],
  update_time: 1796316801,
  label: "Planned Event - WZ - Maintenance - Litter Pickup Operations - 12/09/26",
  icon: "inactive_construction",
  jurisdiction: "Carroll (County)",
  description:
    "On I-77 North in the County of Carroll from mile marker 0 to mile marker 24, motorists can expect potential delays in this area from 12/10/26 at 7:00 PM until 12/11/26 at 6:00 AM due to roadside maintenance.",
};

function fillerRecords(n) {
  const out = {};
  const now = Math.floor(Date.now() / 1000);
  for (let i = 0; i < n; i++) {
    out[`FILLER-${i}`] = {
      route: "I-81N",
      mrm: "100",
      label: "Planned Event - WZ - Construction",
      description: "On I-81 in Roanoke County, road work ahead.",
      coords1: [-80.0, 37.3],
      coords2: null,
      update_time: now,
    };
  }
  return out;
}

function mdyEastern(ms) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "2-digit", month: "numeric", day: "numeric" })
      .formatToParts(new Date(ms))
      .map((x) => [x.type, x.value])
  );
  return `${p.month}/${p.day}/${p.year}`;
}

async function runScenario(name) {
  const day = 24 * 3600 * 1000;
  const startDay = name === "future" ? mdyEastern(Date.now() + 2 * day) : mdyEastern(Date.now() - 2 * day);
  const endDay = mdyEastern(Date.now() + 3 * day);
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u === EVENTS_URL) {
      const body = fillerRecords(25);
      body[S593.id] = {
        ...S593,
        description: `On I-77 North in the County of Carroll from mile marker 0 to mile marker 24, motorists can expect potential delays in this area from ${startDay} at 7:00 PM until ${endDay} at 6:00 AM due to roadside maintenance.`,
      };
      return { ok: true, status: 200, json: async () => body };
    }
    if (u === MINOR_URL) {
      return { ok: true, status: 200, json: async () => ({ type: "FeatureCollection", features: [] }) };
    }
    throw new Error("unstubbed url " + u);
  };
  const { getCorridor } = await import("../lib/feeds.js");
  const c = await getCorridor();
  if (!c.ok) throw new Error("corridor read failed unexpectedly");
  const want = name === "future" ? "OPEN" : "RESTRICTED";
  if (c.combined.statusWord !== want) {
    throw new Error(`planned record starting ${startDay} rendered ${c.combined.statusWord}, expected ${want}`);
  }
  for (const s of Object.values(c.segments)) {
    if (s.statusWord !== want) throw new Error(`segment ${s.name} rendered ${s.statusWord}, expected ${want}`);
  }
  console.log(`PASS ${name}`);
}

async function unitChecks() {
  const mod = await import("../lib/feeds.js");
  const f = mod.plannedNotYetStarted;
  if (typeof f !== "function") throw new Error("plannedNotYetStarted is not exported");
  // Dec 10, 2026, 10:15 AM PST = 1:15 PM EST: the S-593 window has not opened.
  const before = Date.UTC(2026, 11, 10, 18, 15);
  // 7:00 PM EST Dec 10 = 00:00 UTC Dec 11.
  const atStart = Date.UTC(2026, 11, 11, 0, 0);
  const during = Date.UTC(2026, 11, 11, 3, 0);
  const cases = [
    ["S-593 verbatim, before the window", S593.label, S593.description, before, true],
    ["S-593 verbatim, at 7:00 PM EST", S593.label, S593.description, atStart, false],
    ["S-593 verbatim, during the window", S593.label, S593.description, during, false],
    ["not a Planned label", "Major Incident - Traffic - Crash", S593.description, before, false],
    ["recurring wording", S593.label, "Nightly lane closures from 12/10/26 at 7:00 PM until 12/20/26 at 6:00 AM.", before, false],
    ["no start date", S593.label, "On I-77 North, road work ahead.", before, false],
    ["unreadable month", S593.label, "Delays from 13/10/26 at 7:00 PM until 12/11/26 at 6:00 AM.", before, false],
    ["one start past, one future", S593.label, "Delays from 12/9/26 at 7:00 PM and from 12/12/26 at 7:00 PM.", before, false],
  ];
  let failed = 0;
  for (const [label, l, d, now, want] of cases) {
    const got = f(l, d, now);
    if (got !== want) {
      console.error(`FAIL ${label}: got ${got}, expected ${want}`);
      failed++;
    } else console.log(`PASS ${label}`);
  }
  if (failed) throw new Error(`${failed} unit case(s) failed`);
}

const scenario = process.argv[2];
if (scenario === "unit") {
  unitChecks().catch((err) => {
    console.error(`FAIL unit: ${err.message}`);
    process.exit(1);
  });
} else if (scenario) {
  runScenario(scenario).catch((err) => {
    console.error(`FAIL ${scenario}: ${err.message}`);
    process.exit(1);
  });
} else {
  let failed = 0;
  for (const name of ["unit", "future", "started"]) {
    try {
      execFileSync(process.execPath, [SELF, name], { stdio: "inherit" });
    } catch {
      failed++;
    }
  }
  if (failed) {
    console.error(`${failed} scenario(s) failed`);
    process.exit(1);
  }
  console.log("All future planned event scenarios passed");
}
