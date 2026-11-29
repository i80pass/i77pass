#!/usr/bin/env node
// Verdict regression tests for lib/feeds.js (run: node tests/verdict.test.mjs).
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

async function runScenario(name) {
  const now = Math.floor(Date.now() / 1000);
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (name === "failclosed" && u === EVENTS_URL) {
      throw new Error("simulated VDOT outage");
    }
    if (u === EVENTS_URL) {
      const body = fillerRecords(25);
      if (name === "congestion") {
        body["INSW-CONGESTION-TEST"] = {
          route: "I-77S",
          mrm: "6",
          label: "Major Incident - Traffic - Congestion/Delay",
          description:
            "On I-77 South in Carroll County, motorists can expect delays due to congestion. Traffic backups are approximately 2 miles.",
          coords1: [-80.74, 36.66],
          coords2: null,
          update_time: now,
        };
      }
      return { ok: true, status: 200, json: async () => body };
    }
    if (u === MINOR_URL) {
      return { ok: true, status: 200, json: async () => ({ type: "FeatureCollection", features: [] }) };
    }
    throw new Error("unstubbed url " + u);
  };
  const { getCorridor } = await import("../lib/feeds.js");
  const corridor = await getCorridor();
  if (name === "congestion") {
    const seg = corridor.segments[2]; // Lambsburg to Fancy Gap, mp 4.5 to 9
    if (!corridor.ok) throw new Error("corridor read failed unexpectedly");
    if (!seg.restricted || seg.statusWord !== "RESTRICTED") {
      throw new Error(
        `in corridor congestion posting rendered ${seg.statusWord}, expected RESTRICTED`
      );
    }
  } else if (name === "failclosed") {
    if (corridor.ok || corridor.combined.statusWord !== "STATUS UNAVAILABLE") {
      throw new Error(
        `failed VDOT read rendered ${corridor.combined.statusWord}, expected STATUS UNAVAILABLE`
      );
    }
  } else if (name === "clear") {
    if (!corridor.ok || corridor.combined.statusWord !== "OPEN") {
      throw new Error(
        `empty corridor rendered ${corridor.combined.statusWord}, expected OPEN`
      );
    }
  }
  console.log(`PASS ${name}`);
}

const scenario = process.argv[2];
if (scenario) {
  runScenario(scenario).catch((err) => {
    console.error(`FAIL ${scenario}: ${err.message}`);
    process.exit(1);
  });
} else {
  let failed = 0;
  for (const name of ["congestion", "failclosed", "clear"]) {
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
  console.log("All verdict scenarios passed");
}
