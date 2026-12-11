// Dormant mode (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md): no
// live status reads. The Check current conditions card takes the
// verdict's place, the climb segments are plain links, the live events
// list is gone, and our record stays as dated history. Saved and
// revalidated every 30 minutes. Notes below describe the original build.
//
// The Fancy Gap page: the flagship place page for the mountain
// itself, owning the "Fancy Gap road conditions" and "Fancy Gap
// fog" query cluster (Dec 4, 2026 build out: our log, sourced copy). Verdict first, built from the two climb
// segments, cameras directly under the verdict, the mountain's
// own editorial in six sections (original writing for this
// corridor), events, weather, storm alerts, and FAQs.

import Link from "next/link";
import CheckConditions from "@/components/CheckConditions";
import SegmentList from "@/components/SegmentList";
import CameraStrip from "@/components/CameraStrip";
import CameraTour from "@/components/CameraTour";
import { cameraSrc } from "@/components/CameraCard";
import WeatherStrip from "@/components/WeatherStrip";
import FaqBlock from "@/components/FaqBlock";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { getPointWeather } from "@/lib/weather";
import { SEGMENTS } from "@/lib/segments";
import { camerasForSegment, CAMERAS } from "@/lib/cameras";
import { fancyGapGuide } from "@/lib/fancy-gap-guide";
import { getHistoryEntries } from "@/lib/history";
import { segmentSpells, segmentRecordSentences, spellLabel, spellSpan } from "@/lib/segment-record";
import { webPageSchema, faqSchema, cameraListSchema, breadcrumbSchema, placeSchema } from "@/lib/schema";
import { SITE, siteUrl } from "@/lib/site-config";

export const revalidate = 1800;
export const metadata = {
  title: "Fancy Gap Road Conditions on I-77 Today | i77pass.com",
  description:
    "Live I-77 status over Fancy Gap, VA from VDOT, every climb camera from the NC line to Exit 8, and our own log of restrictions on the climb.",
  alternates: { canonical: siteUrl("/fancy-gap") },
  openGraph: { title: "Fancy Gap Road Conditions on I-77 Today | i77pass.com", description: "Live I-77 status, closures, and climb cameras at Fancy Gap, Virginia, from VDOT via 511 Virginia.", images: ["/og-image.png"] },
};

const WEATHER_POINTS = [
  { name: "Cana", slug: "cana", lat: 36.5833, lon: -80.6681 },
  { name: "Fancy Gap", slug: "fancy-gap", lat: 36.6681, lon: -80.7017 },
  { name: "Hillsville", slug: "hillsville", lat: 36.7622, lon: -80.7345 },
];

export default async function FancyGapPage() {
  const weather = await getPointWeather(WEATHER_POINTS);
  const climbCameras = [...camerasForSegment(1), ...camerasForSegment(2)];
  const climbMeta = SEGMENTS.filter((s) => s.key === 1 || s.key === 2);
  const log = getHistoryEntries(1000);
  const climbRecord = log.enabled
    ? climbMeta.map((s) => ({ slug: s.slug, name: s.name, lines: segmentRecordSentences(log.entries, s.name, s.slug), spells: segmentSpells(log.entries, s.slug).slice(-4).reverse() })).filter((r) => r.lines.length > 0)
    : [];
  const cameraMileposts = climbCameras.map((c) => c.milepost).filter((m) => Number.isFinite(m));
  const topCameras = cameraMileposts.filter((m) => m >= 7).map((m) => `milepost ${m}`);

  const guide = fancyGapGuide(CAMERAS, SEGMENTS);
  const faqs = [
    {
      q: "Is I-77 open over Fancy Gap today?",
      a: `This site no longer shows a live status. For whether I-77 is open over Fancy Gap, check 511 Virginia, VDOT's official report, linked at the top of this page. Open is only half the question on this mountain. The other half is whether you can see: check the summit cameras near mileposts 7 to 9 for fog before you start the climb.`,
    },
    {
      q: "How do I know if Fancy Gap is foggy right now?",
      a: `Look at the cameras at the top of the climb${topCameras.length ? `, ${topCameras.join(" and ")}` : ""}. They are the last cameras on the climb in VDOT's list, the nearest to Exit 8. If those frames are white or grey, visibility at the top is poor. VDOT's variable speed signs on the climb are the second signal: a lowered posted speed is VDOT's own call on conditions ahead.`,
    },
    {
      q: "What should I do if the climb is fogged in?",
      a: "You have three choices. Wait off the interstate at Exit 1, Exit 8 or Exit 14 until the cameras clear. Take US 52, a two lane mountain road, slowly. Or take another route. Whatever you choose, the posted speed on VDOT's variable signs is the legal limit on the climb.",
    },
    {
      q: "What is the detour if Fancy Gap closes?",
      a: "VDOT posts a detour with each full closure on 511 Virginia. Follow the posted detour rather than improvising on mountain roads in the weather that closed the interstate. US 52 runs parallel between Cana, Fancy Gap and Hillsville, but it is a two lane road.",
    },
    {
      q: "Are there chain requirements at Fancy Gap?",
      a: "Check 511 Virginia, VDOT's official report, before you leave. In winter, VDOT posts advisories, treats and plows the climb, lowers speeds, and restricts or closes the road when conditions require it. The restrictions page on this site explains the postings in plain language.",
    },
    ...(climbRecord.length
      ? [{ q: "How often is the Fancy Gap climb restricted or closed?", a: `${climbRecord.map((r) => r.lines.join(" ")).join(" ")} This is history from our own log of the VDOT feed, which ended on December 11, 2026.` }]
      : []),
    ...guide.faqs,
  ];

  const sections = [
    {
      h: "Where Fancy Gap is on I-77",
      paras: [
        "Fancy Gap is in Carroll County, Virginia, where Interstate 77 climbs the Blue Ridge escarpment north of the North Carolina line. Virginia numbers its I-77 exits by milepost from that line, so Exit 1 is Lambsburg, Exit 8 is Fancy Gap and Exit 14 is Hillsville.",
        "Our segment records put the road near 1,400 feet at the state line and near 2,800 feet at Exit 8. At Exit 8, I-77 meets US 52 and crosses the Blue Ridge Parkway near Parkway milepost 199.5.",
        `VDOT lists ${climbCameras.length} cameras on the climb from the state line to Exit 8${cameraMileposts.length ? `, from milepost ${cameraMileposts[0]} to milepost ${cameraMileposts[cameraMileposts.length - 1]}` : ""}. They are the strip near the top of this page, in driving order.`,
      ],
    },
    {
      h: "Fog and the variable speed signs",
      paras: [
        "On March 31, 2013, 95 vehicles were involved in 17 separate crashes within about a one mile span of I-77 near Fancy Gap, in fog, as Virginia State Police reported the next day. Three people died.",
        "VDOT runs a variable speed limit system on the climb. The signs lower the posted speed when visibility drops, and the number on the sign is the legal limit. If the top cameras are white, drive to the sign or wait at an exit until the frames clear.",
      ],
    },
    {
      h: "Trucks on the grade",
      paras: [
        "Northbound, loaded trucks slow on the climb while cars hold interstate speed, so expect slow trucks ahead and do not sit beside one in poor visibility. Southbound, trucks descend on their brakes from Exit 8 to the state line.",
        "When VDOT posts a high profile vehicle advisory for wind on this corridor, it shows on 511 Virginia with VDOT's own wording and time.",
      ],
    },
    {
      h: "Exits 1, 8 and 14",
      paras: [
        "The climb has three exits. Exit 1 at Lambsburg is the last exit before the grade northbound. Exit 8 at Fancy Gap has US 52, the Blue Ridge Parkway, fuel and food. Exit 14 at Hillsville has fuel, food and lodging. Between Exit 1 and Exit 8 there is no exit.",
        "Northbound, check the top cameras at or before Exit 1. Southbound, check them at Exit 14 before the descent. Exit 8 is the place to get off and wait in either direction.",
      ],
    },
    ...guide.sections,
    {
      h: "Winter at Fancy Gap",
      paras: [
        "In winter VDOT plows and treats the climb, posts advisories and lowered speeds, and restricts or closes the road when it decides conditions require it. Each of those postings appears on 511 Virginia as VDOT writes it, and the restrictions page explains what each one means for your drive.",
      ],
    },
  ];

  const tourCameras = [...new Map(climbCameras.map((c) => [c.registryId ?? c.slug, c])).entries()].map(([key, c]) => ({
    key,
    location: c.location,
    nearestMilepostMarker: c.nearestMilepostMarker,
    elevationFt: c.elevationFt,
    imageUrl: c.imageUrl,
    still: cameraSrc(c),
  }));

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webPageSchema({ path: "/fancy-gap", title: metadata.title, description: metadata.description }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Fancy Gap", path: "/fancy-gap" },
          ]),
          placeSchema({ name: "Fancy Gap, Virginia", lat: 36.6681, lon: -80.7017, elevationFt: 2900, description: "Fancy Gap, Virginia, where Interstate 77 climbs the Blue Ridge escarpment in Carroll County." }),
          ...(climbCameras.length ? [cameraListSchema(climbCameras.slice(0, 3), "I-77 Webcams, the Fancy Gap Climb")] : []),
          faqSchema(faqs),
        ]}
      />
      <h1 className="text-xl md:text-2xl font-black text-on-surface mb-4 tracking-wide uppercase">
        Fancy Gap Road Conditions
      </h1>
      <CheckConditions road="I-77 over Fancy Gap" />

      <CameraStrip
        cameras={climbCameras}
        priorityFirst
        heading="Fancy Gap webcams, the climb"
        sub="VDOT cameras from the state line to Exit 8, in driving order. The last frames are the top of the climb. Still images from 511 Virginia, credited to VDOT."
        seeAllHref="/cameras"
        emptyText="No cameras are listed for the climb yet. For road conditions, check 511 Virginia, linked above."
      />

      {/* Camera Tour like the i80pass homepage: every camera in the
          camera block above, in driving order, deduplicated; the still is
          the grid's own URL. */}
      <CameraTour cameras={tourCameras} />

      <AdSlot slot="belowCameras" />

      <section aria-label="Climb segments" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">The climb, segment by segment</h2>
        <SegmentList segments={climbMeta} />
      </section>

      {climbRecord.length > 0 && (
        <section aria-label="Our record for the Fancy Gap climb" className="mt-10">
          <h2 className="text-headline-sm text-on-surface mb-2">Our record for the Fancy Gap climb</h2>
          {climbRecord.map((r) => (
            <div key={r.slug} className="mb-4">
              <p className="text-body-md text-secondary leading-relaxed">{r.lines.join(" ")}</p>
              {r.spells.length > 0 && (
                <ul className="mt-2 space-y-2">
                  {r.spells.map((s) => (
                    <li key={s.from} className="rounded-2xl border border-outline-variant/40 bg-white p-3 text-sm text-secondary">
                      <span className="font-bold text-on-surface">{spellLabel(s.status)}</span>{" "}
                      {spellSpan(s)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <p className="text-xs text-secondary mt-2">
            History from our hourly log of the VDOT feed, newest first. This record ends on December 11, 2026; for current conditions, check 511 Virginia. Each segment&apos;s full record is on its page:{" "}
            <Link href="/segments/state-line-to-lambsburg" className="text-primary font-semibold hover:underline">state line to Lambsburg</Link> and{" "}
            <Link href="/segments/lambsburg-to-fancy-gap" className="text-primary font-semibold hover:underline">Lambsburg to Fancy Gap</Link>.
          </p>
        </section>
      )}

      <WeatherStrip points={weather} />

      <section aria-label="About Fancy Gap" className="mt-10 space-y-8">
        {sections.map((s) => (
          <div key={s.h}>
            <h2 className="text-headline-sm text-on-surface mb-2">{s.h}</h2>
            {s.paras.map((p, i) => (
              <p key={i} className="text-body-md text-secondary leading-relaxed mb-3">{p}</p>
            ))}
          </div>
        ))}
      </section>

      <FaqBlock faqs={faqs} />

      <AdSlot slot="lowerPage" />

      <p className="text-xs text-secondary mt-10">
        {SITE.dataCredit} Driving the whole corridor? See the{" "}
        <Link href="/mount-airy-to-hillsville" className="text-primary font-semibold hover:underline">Mount Airy to Hillsville route page</Link>.
      </p>
    </main>
  );
}
