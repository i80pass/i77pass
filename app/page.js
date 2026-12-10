// Homepage: the whole I-77 Fancy Gap corridor, North Carolina
// line to Hillsville. Section order follows the i80pass master
// and the Gold Standard canonical order: hero heading in the
// master's heading classes, then the verdict box (full width,
// largest type, timestamp, server rendered), then webcams
// directly under the verdict under the camera count rule, then
// the one line answer sentence and the segment status stack in
// the editorial flow, restrictions in the slot the master
// reserves for chain controls (named exception: this site shows
// no chain tier for I-77 and asserts no state law, so the slot carries restrictions and
// advisories in the state's own language), road conditions,
// weather, storm alerts, editorial, and FAQs. Nothing sits
// between the corridor bar and the verdict box. ISR revalidate
// 60, as the master homepage, over the 300 second cached feed
// layer beneath it.

import Link from "next/link";
import VerdictBar from "@/components/VerdictBar";
import SegmentRow from "@/components/SegmentRow";
import CameraStrip from "@/components/CameraStrip";
import CameraTour from "@/components/CameraTour";
import { cameraSrc } from "@/components/CameraCard";
import RoadConditionsCheck from "@/components/RoadConditionsCheck";
import WeatherBlock from "@/components/WeatherBlock";
import FaqBlock from "@/components/FaqBlock";
import StormAlerts from "@/components/StormAlerts";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { getCorridor } from "@/lib/feeds";
import { getBlockWeather } from "@/lib/weather";
import { SEGMENTS } from "@/lib/segments";
import { camerasForSegment, CAMERA_COUNT } from "@/lib/cameras";
import { corridorStatusSentence } from "@/lib/verdict";
import { directionSummary, camerasByDirection, DIRECTION_NOTES, directionFaqs } from "@/lib/home-direction";
import { CAMERAS } from "@/lib/cameras";
import { webPageSchema, webSiteSchema, organizationSchema, faqSchema, roadConditionSchema, cameraListSchema, breadcrumbSchema } from "@/lib/schema";
import { SITE, siteUrl } from "@/lib/site-config";
import { hintLeadStill } from "@/lib/lead-still-hint";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "I-77 Road Conditions Today: Fancy Gap, Virginia | i77pass.com",
  description:
    "Live I-77 road conditions over Fancy Gap, Virginia: fog, closures, restrictions and webcams from the North Carolina line to Hillsville, from 511 Virginia.",
  alternates: { canonical: siteUrl("/") },
  openGraph: { title: "I-77 Road Conditions Today: Fancy Gap, Virginia | i77pass.com", description: "Live I-77 conditions, fog status, closures, restrictions, and webcams over Fancy Gap, Virginia, from VDOT via 511 Virginia.", images: ["/og-image.png"] },
};

const WEATHER_POINTS = [
  { name: "Mount Airy", slug: "mount-airy", lat: 36.4995, lon: -80.6073 },
  { name: "Cana", slug: "cana", lat: 36.5833, lon: -80.6681 },
  { name: "Fancy Gap", slug: "fancy-gap", lat: 36.6681, lon: -80.7017 },
  { name: "Hillsville", slug: "hillsville", lat: 36.7622, lon: -80.7345 },
];

export default async function HomePage() {
  // SPEED (Dec 9, 2026): preload the hero strip's lead still before the
  // live reads (lib/lead-still-hint.js); the strip below is unchanged.
  hintLeadStill(camerasForSegment(2)[0]);
  const [corridor, weather] = await Promise.all([getCorridor(), getBlockWeather(WEATHER_POINTS)]);
  const segments = SEGMENTS.map((s) => corridor.segments[s.key]);
  const combined = { ...corridor.combined, name: "North Carolina Line to Hillsville", statusLine: corridor.combined.statusWord === "STATUS UNAVAILABLE" ? segments[0].statusLine : `Interstate 77, North Carolina line to Hillsville: ${corridor.combined.statusWord.toLowerCase()} based on the worst segment right now.` };
  const sentence = corridorStatusSentence(corridor, segments);
  const climbCameras = camerasForSegment(2);
  const tourCameras = [...new Map(climbCameras.map((c) => [c.registryId ?? c.slug, c])).entries()].map(([key, c]) => ({
    key,
    location: c.location,
    nearestMilepostMarker: c.nearestMilepostMarker,
    elevationFt: c.elevationFt,
    imageUrl: c.imageUrl,
    still: cameraSrc(c),
  }));
  const dirLine = directionSummary(corridor);
  const camGroups = camerasByDirection(CAMERAS);

  const faqs = [
    ...directionFaqs(dirLine, camGroups),
    {
      q: "Is I-77 open over Fancy Gap right now?",
      a: `${sentence} The verdict box at the top of this page is built from VDOT events on Interstate 77 between the North Carolina line and Hillsville and refreshes every few minutes. On this mountain, open is only half the answer: check the cameras for fog before you climb.`,
    },
    {
      q: "How do I check for fog on Fancy Gap?",
      a: "Look at the cameras, not a forecast. VDOT has cameras along the whole climb, from milepost 0.1 at the state line to 8.7 past Fancy Gap, and each one has its own page here. When VDOT signs on the corridor carry a message, it shows in the signs section of this page, word for word from the feed.",
    },
    {
      q: "How long is the Fancy Gap climb?",
      a: "The climb runs from milepost 0 at the North Carolina line to Exit 8 at Fancy Gap, about 8 miles by the exit numbers. Our segment records put the road near 1,400 feet at the state line and near 2,800 feet at Fancy Gap.",
    },
    {
      q: "Do I need chains on I-77 in Virginia?",
      a: "Check the live status at the top of this page before you leave. In winter weather VDOT posts advisories, speed reductions, and restrictions, and closes the road when it has to; each appears here in VDOT's own words, and a posted sign always outranks this site. See the restrictions and winter traction page for how the system works.",
    },
    {
      q: "Where are the cameras on I-77 over Fancy Gap?",
      a: CAMERA_COUNT
        ? `VDOT lists ${CAMERA_COUNT} cameras on this corridor between mileposts 0.1 and 15, and every camera has its own page on this site. Stills are VDOT images served live from the agency feed and credited to VDOT. The densest coverage is on the climb itself, mileposts 4.3 to 8.7.`
        : "The corridor cameras are published by VDOT through 511 Virginia, and this site hot links the stills with credit to VDOT, never rehosting them.",
    },
    {
      q: "What is the worst thing that has happened on this climb?",
      a: "A fog pileup. On March 31, 2013, 95 vehicles were involved in 17 separate crashes within about a one mile span of I-77 near Fancy Gap, in fog, as Virginia State Police reported the next day. Three people died. That record is why this page leads with a verdict and cameras instead of a forecast.",
    },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webSiteSchema(),
          organizationSchema(),
          webPageSchema({ path: "/", title: metadata.title, description: metadata.description, dateModified: corridor.fetchedAt.toISOString() }),
          roadConditionSchema({ path: "/", name: "Interstate 77 Road Conditions, North Carolina Line to Hillsville", seg: combined, dateModified: corridor.fetchedAt.toISOString() }),
          breadcrumbSchema([{ name: "Home", path: "/" }]),
          faqSchema(faqs),
          ...(climbCameras.length ? [cameraListSchema(climbCameras.slice(0, 3), "I-77 Webcams, the Fancy Gap Climb")] : []),
        ]}
      />
      <h1 className="text-xl md:text-2xl font-black text-on-surface mb-4 tracking-wide uppercase">
        I-77 Road Conditions: Fancy Gap, Virginia
      </h1>
      <VerdictBar seg={combined} fetchedAt={corridor.fetchedAt} label="Interstate 77 current status" />

      <CameraStrip
        cameras={climbCameras}
        priorityFirst
        heading="Live Webcams"
        sub="VDOT cameras on the Fancy Gap climb, the steepest miles, in driving order. On this mountain the camera is the fog report. Still images from 511 Virginia, credited to VDOT."
        seeAllHref="/cameras"
        emptyText="No cameras are listed for this part of the corridor yet. The verdict above comes from the VDOT event feed and does not depend on the cameras."
      />
      {/* Camera Tour like i80pass: every homepage camera in driving
          order, deduplicated; the still is the grid's own URL. */}
      <CameraTour cameras={tourCameras} />

      {/* Ad slot 1 of 2: below the webcams. Renders nothing until
          AdSense is activated (the AdSlot gate). */}
      <AdSlot slot="belowCameras" />

      <p className="answer-first text-lg md:text-xl font-semibold leading-snug mt-10">{sentence}</p>

      <section aria-label="Segment status" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">I-77 segment by segment</h2>
        <div className="space-y-3">
          {segments.map((seg) => (
            <SegmentRow key={seg.key} seg={seg} />
          ))}
        </div>
      </section>

      <RoadConditionsCheck corridor={corridor} />

      <section aria-label="I-77 northbound and southbound" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-2">I-77 north and south: which side is moving</h2>
        <p className="text-body-md text-on-surface font-semibold leading-relaxed">{dirLine}</p>
        {DIRECTION_NOTES.map((p, i) => (
          <p key={i} className="text-body-md text-secondary leading-relaxed mt-3">{p}</p>
        ))}
        <div className="grid md:grid-cols-2 gap-6 mt-4">
          <div>
            <h3 className="font-bold text-on-surface mb-2">Northbound cameras, climbing toward Hillsville</h3>
            <ul className="text-sm space-y-1">
              {camGroups.north.map((c) => (
                <li key={c.slug}>
                  <Link href={`/cameras/${c.slug}`} className="text-primary hover:underline">Milepost {c.milepost}</Link>
                  <span className="text-secondary">, near {c.nearestTown}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-bold text-on-surface mb-2">Southbound cameras, descending toward Mount Airy</h3>
            <ul className="text-sm space-y-1">
              {camGroups.south.map((c) => (
                <li key={c.slug}>
                  <Link href={`/cameras/${c.slug}`} className="text-primary hover:underline">Milepost {c.milepost}</Link>
                  <span className="text-secondary">, near {c.nearestTown}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {camGroups.other.length > 0 && (
          <p className="text-sm text-secondary mt-3">
            Not labelled for one side:{" "}
            {camGroups.other.map((c, i) => (
              <span key={c.slug}>
                {i > 0 ? ", " : ""}
                <Link href={`/cameras/${c.slug}`} className="text-primary hover:underline">{c.name.replace(/^I-77 at /, "")}</Link>
              </span>
            ))}
            .
          </p>
        )}
        <p className="text-body-md text-secondary leading-relaxed mt-3">
          The split is uneven by stretch. On the climb between Lambsburg and Fancy Gap, VDOT labels{" "}
          {camGroups.north.filter((c) => c.segment === 2).length} cameras Northbound and{" "}
          {camGroups.south.filter((c) => c.segment === 2).length} Southbound, so a southbound driver coming off the
          plateau sees fewer frames of the grade from that side. Between Fancy Gap and Hillsville the count is{" "}
          {camGroups.north.filter((c) => c.segment === 3).length} Northbound and{" "}
          {camGroups.south.filter((c) => c.segment === 3).length} Southbound. Every camera links to its own page with
          the current VDOT still and its neighbours up and down the road. Of the frames without a side label, the
          milepost 0.1 camera is the first view north of the state line, and VDOT labels the milepost 2.7 camera
          Median, set between the two carriageways near Lambsburg rather than on either one. Treat those two as
          shared evidence: useful whichever way you travel, decisive for neither.
        </p>
      </section>

      <section aria-label="Restrictions and advisories on I-77" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-2">Restrictions and advisories on I-77</h2>
        <p className="text-body-md text-secondary leading-relaxed">
          This site shows no chain tier for I-77 and never makes one up. What VDOT posts are restrictions,
          advisories, and closures: variable speed limits that drop when the fog comes down, wind advisories
          for high profile vehicles on the climb, winter advisories and treatment reports, and full closures
          when a crash or a storm shuts the mountain. Read the{" "}
          <Link href="/restrictions" className="text-primary font-semibold hover:underline">restrictions and winter traction page</Link>{" "}
          before a trip to learn how to read each posting, and the{" "}
          <Link href="/chains" className="text-primary font-semibold hover:underline">I-77 chain control page</Link>{" "}
          for what VDOT has posted on the mountain right now.
        </p>
      </section>

      {corridor.signs.length > 0 && (
        <section aria-label="Message signs" className="mt-10">
          <h2 className="text-headline-sm text-on-surface mb-3">What the highway signs say</h2>
          <div className="space-y-3">
            {corridor.signs.slice(0, 4).map((s) => (
              <div key={s.id} className="rounded-2xl border border-outline-variant/40 bg-[#0f172a] p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-400/80">{s.name}</p>
                {s.messages.map((m, i) => (
                  <p key={i} className="font-mono font-bold text-amber-300 text-lg leading-snug mt-1">{m}</p>
                ))}
              </div>
            ))}
          </div>
        </section>
      )}

      <WeatherBlock towns={weather} />

      <div className="mt-10">
        <StormAlerts />
      </div>

      <section aria-label="The drive" className="mt-10 space-y-6">
        <div>
          <h2 className="text-headline-sm text-on-surface mb-2">One mountain, one answer</h2>
          <p className="text-body-md text-secondary leading-relaxed">
            Interstate 77 runs from Cleveland, Ohio, to Columbia, South Carolina, and in Virginia it crosses the
            Blue Ridge at Fancy Gap. The crossing is a climb up the face of the escarpment from the North Carolina line to the plateau at Fancy Gap. This site
            exists to answer one question in plain language before you leave: is the mountain open, restricted,
            or closed today, and can you see where you are going when you get there. The verdict at the top of
            this page is built from the official VDOT feed, with the corridor&apos;s cameras, current
            restrictions, and weather for the same drive on the same page.
          </p>
        </div>
        <div>
          <h2 className="text-headline-sm text-on-surface mb-2">Why this mountain needs a check every time</h2>
          <p className="text-body-md text-secondary leading-relaxed">
            Fog is the hazard behind this corridor's best known crash: on March 31, 2013, 95 vehicles were involved in 17 crashes in fog near Fancy Gap.
            VDOT also posts wind advisories for high profile vehicles, winter weather postings and crash closures
            on this grade, and each appears on this page in VDOT's own words when it is posted. Before every trip: check the verdict, read the summit cameras, then
            decide whether to climb, wait at Exit 1 or Exit 8, or plan around the mountain. Driving the whole
            route? The{" "}
            <Link href="/mount-airy-to-hillsville" className="text-primary font-semibold hover:underline">Mount Airy to Hillsville route page</Link>{" "}
            lines the segments up as one drive, the{" "}
            <Link href="/fancy-gap" className="text-primary font-semibold hover:underline">Fancy Gap page</Link>{" "}
            tells the mountain&apos;s own story, and the{" "}
            <Link href="/compare" className="text-primary font-semibold hover:underline">segment comparison page</Link>{" "}
            puts the three segments side by side.
          </p>
        </div>
      </section>

      <FaqBlock faqs={faqs} />

      {/* Ad slot 2 of 2: lower page, above the footer. Renders
          nothing until AdSense is activated (the AdSlot gate). */}
      <AdSlot slot="lowerPage" />

      <p className="text-xs text-secondary mt-10">{SITE.dataCredit}</p>
    </main>
  );
}

