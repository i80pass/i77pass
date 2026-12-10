// The I-77 highway page, the master's highway page pattern: the
// anchor interstate's own page, owning the "I-77 road conditions"
// query cluster. Hero heading in the master's heading classes,
// verdict first, cameras directly under the verdict under the
// camera count rule, then the answer sentence and the segment
// stack, message signs when the feed carries them, corridor
// facts, editorial, and FAQs.

import Link from "next/link";
import VerdictBar from "@/components/VerdictBar";
import SegmentRow from "@/components/SegmentRow";
import EventsList from "@/components/EventsList";
import CameraStrip from "@/components/CameraStrip";
import CameraTour from "@/components/CameraTour";
import { cameraSrc } from "@/components/CameraCard";
import WeatherStrip from "@/components/WeatherStrip";
import FaqBlock from "@/components/FaqBlock";
import StormAlerts from "@/components/StormAlerts";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { getCorridor } from "@/lib/feeds";
import { getPointWeather } from "@/lib/weather";
import { SEGMENTS } from "@/lib/segments";
import { CAMERAS, CAMERA_COUNT, camerasForSegment } from "@/lib/cameras";
import { getHistoryEntries } from "@/lib/history";
import { summarizeLog, recordSentences } from "@/lib/alerts-record";
import { segmentRecordSentences } from "@/lib/segment-record";
import { corridorStatusSentence } from "@/lib/verdict";
import { webPageSchema, faqSchema, roadConditionSchema, cameraListSchema, breadcrumbSchema, placeSchema } from "@/lib/schema";
import { SITE, siteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "I-77 Virginia Road Conditions Today | i77pass.com",
  description:
    "Live I-77 status in Virginia from the NC line to Hillsville: VDOT closures and restrictions, every corridor camera, and our own log by segment.",
  alternates: { canonical: siteUrl("/i-77") },
  openGraph: { title: "I-77 Virginia Road Conditions Today | i77pass.com", description: "Live Interstate 77 conditions in Virginia, NC line to Hillsville, from VDOT via 511 Virginia.", images: ["/og-image.png"] },
};

const WEATHER_POINTS = [
  { name: "Mount Airy", slug: "mount-airy", lat: 36.4995, lon: -80.6073 },
  { name: "Cana", slug: "cana", lat: 36.5833, lon: -80.6681 },
  { name: "Fancy Gap", slug: "fancy-gap", lat: 36.6681, lon: -80.7017 },
  { name: "Hillsville", slug: "hillsville", lat: 36.7622, lon: -80.7345 },
];

export default async function HighwayPage() {
  const [corridor, weather] = await Promise.all([getCorridor(), getPointWeather(WEATHER_POINTS)]);
  const segments = SEGMENTS.map((s) => corridor.segments[s.key]);
  const combined = {
    ...corridor.combined,
    name: "Interstate 77",
    statusLine:
      corridor.combined.statusWord === "STATUS UNAVAILABLE"
        ? segments[0].statusLine
        : `Interstate 77, North Carolina line to Hillsville: ${corridor.combined.statusWord.toLowerCase()} based on the worst segment right now.`,
  };
  const sentence = corridorStatusSentence(corridor, segments);
  const log = getHistoryEntries(1000);
  const logSummary = log.enabled ? summarizeLog(log.entries, SEGMENTS) : null;
  const logLines = recordSentences(logSummary);
  const segmentLog = log.enabled ? SEGMENTS.map((s) => ({ slug: s.slug, lines: segmentRecordSentences(log.entries, s.name, s.slug) })) : [];
  const logFor = (slug) => (segmentLog.find((r) => r.slug === slug)?.lines || []).slice(1).join(" ");

  const faqs = [
    {
      q: "What are the road conditions on I-77 right now?",
      a: `${sentence} Segment by segment detail is in the stack on this page, and each segment page carries its own events, cameras, and weather. Read the cameras with the verdict: the cameras show visibility directly.`,
    },
    {
      q: "How long is Interstate 77?",
      a: "Interstate 77 runs from Columbia, South Carolina to Cleveland, Ohio. This site covers its first 15 miles in Virginia, where it climbs the Blue Ridge at Fancy Gap, from the North Carolina line (milepost 0) to Hillsville (Exit 14).",
    },
    {
      q: "What is the elevation change on this stretch of I-77?",
      a: "Our segment records put the road near 1,400 feet at the North Carolina line and near 2,800 feet at the top of the escarpment near Fancy Gap, Exit 8. It then rolls across the plateau to Hillsville.",
    },
    {
      q: "Does I-77 have chain controls in winter?",
      a: "This site shows no chain tier for I-77 and never makes one up. On this corridor VDOT posts restrictions, advisories, variable speed limits, and closures, and this site reports those posts in the state's own language.",
    },
    {
      q: "Where does I-77 enter Virginia?",
      a: "At milepost 0, the North Carolina line, north of Mount Airy, North Carolina. Exit 1 is Lambsburg, Exit 8 is Fancy Gap and Exit 14 is Hillsville. Virginia numbers its I-77 exits by milepost from that line.",
    },
    ...(logLines.length
      ? [{ q: "How often is I-77 in Virginia closed or restricted?", a: `${logLines.join(" ")} This is history from our own log of the VDOT feed for the North Carolina line to Hillsville, not the status right now.` }]
      : []),
    {
      q: "Why does this stretch of I-77 close?",
      a: "Fog crashes first: on March 31, 2013, 95 vehicles were involved in 17 crashes in fog near Fancy Gap. Winter storms close it when the plateau ices, wind advisories stop high profile vehicles, and any serious crash on the grade can close a direction while it clears. Closure and restriction events appear on this page from the VDOT feed as the state posts them.",
    },
  ];

  const tourCameras = [...new Map(CAMERAS.map((c) => [c.registryId ?? c.slug, c])).entries()].map(([key, c]) => ({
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
          webPageSchema({ path: "/i-77", title: metadata.title, description: metadata.description, dateModified: corridor.fetchedAt.toISOString() }),
          roadConditionSchema({ path: "/i-77", name: "Interstate 77 Road Conditions", seg: combined, dateModified: corridor.fetchedAt.toISOString() }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "I-77", path: "/i-77" },
          ]),
          placeSchema({ name: "Interstate 77, Fancy Gap, Virginia", lat: 36.66, lon: -80.73, elevationFt: 2800, description: "Interstate 77 from the North Carolina line to Hillsville, Virginia, over Fancy Gap on the Blue Ridge." }),
          ...(CAMERAS.length ? [cameraListSchema(CAMERAS.slice(0, 3), "I-77 Webcams")] : []),
          faqSchema(faqs),
        ]}
      />
      <h1 className="text-xl md:text-2xl font-black text-on-surface mb-4 tracking-wide uppercase">
        I-77 Virginia Road Conditions
      </h1>
      <VerdictBar seg={combined} fetchedAt={corridor.fetchedAt} label="Interstate 77 current status" />

      <CameraStrip
        cameras={CAMERAS}
        priorityFirst
        heading="I-77 webcams"
        sub={CAMERA_COUNT ? `${CAMERA_COUNT} VDOT cameras on the corridor, in driving order. The full set, grouped by segment, is on the cameras page.` : "VDOT cameras on the corridor, in driving order. The full set, grouped by segment, is on the cameras page."}
        seeAllHref="/cameras"
        emptyText="No cameras are listed for this corridor yet. The verdict above comes from the VDOT event feed and does not depend on the cameras."
      />

      {/* Camera Tour like the i80pass homepage: every camera in the
          camera block above, in driving order, deduplicated; the still is
          the grid's own URL. */}
      <CameraTour cameras={tourCameras} />

      <AdSlot slot="belowCameras" />

      <p className="answer-first text-lg md:text-xl font-semibold leading-snug mt-10">{sentence}</p>

      <section aria-label="Segment status" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">The corridor in three segments</h2>
        <div className="space-y-3">
          {segments.map((seg) => (
            <SegmentRow key={seg.key} seg={seg} />
          ))}
        </div>
      </section>

      <section aria-label="All VDOT events on I-77" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">All events on Interstate 77</h2>
        <EventsList
          events={corridor.combined.events}
          emptyText={
            corridor.ok
              ? "VDOT posts no events on Interstate 77 on this corridor right now."
              : "No VDOT events can be shown right now, because the live feed is not answering."
          }
        />
      </section>

      <section aria-label="I-77 in Virginia by segment" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">I-77 in Virginia, mile by mile</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-secondary">
            <thead>
              <tr className="text-left text-on-surface">
                <th className="py-2 pr-3">Segment</th>
                <th className="py-2 pr-3">Mileposts</th>
                <th className="py-2 pr-3">Elevation</th>
                <th className="py-2">VDOT cameras</th>
              </tr>
            </thead>
            <tbody>
              {SEGMENTS.map((s) => (
                <tr key={s.slug} className="border-t border-outline-variant/40 align-top">
                  <td className="py-2 pr-3">
                    <Link href={`/segments/${s.slug}`} className="text-primary font-semibold hover:underline">{s.name}</Link>
                  </td>
                  <td className="py-2 pr-3">{s.mpFrom} to {s.mpTo}</td>
                  <td className="py-2 pr-3">{s.elevToFt != null ? `${s.elevFromFt.toLocaleString("en-US")} to ${s.elevToFt.toLocaleString("en-US")} ft` : `${s.elevFromFt.toLocaleString("en-US")} ft at the south end`}</td>
                  <td className="py-2">{camerasForSegment(s.key).length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-secondary mt-2">Mileposts and approximate elevations from our segment records; camera counts from VDOT&apos;s camera list on 511 Virginia.</p>
      </section>

      {logLines.length > 0 && (
        <section aria-label="Our log for I-77 in Virginia" className="mt-10">
          <h2 className="text-headline-sm text-on-surface mb-2">Our log for I-77 in Virginia</h2>
          <p className="text-body-md text-secondary leading-relaxed">{logLines.join(" ")}</p>
          <ul className="mt-3 space-y-2">
            {SEGMENTS.map((s) => (logFor(s.slug) ? (
              <li key={s.slug} className="rounded-2xl border border-outline-variant/40 bg-white p-3 text-sm text-secondary">
                <span className="font-bold text-on-surface">{s.name}:</span> {logFor(s.slug)}
              </li>
            ) : null))}
          </ul>
          <p className="text-xs text-secondary mt-2">
            History from our hourly log of the VDOT feed. It is not the status right now: the bar at the top is. The full log is on the{" "}
            <Link href="/status-history" className="text-primary font-semibold hover:underline">status history page</Link>.
          </p>
        </section>
      )}

      <WeatherStrip points={weather} />

      <section aria-label="About Interstate 77" className="mt-10 space-y-6">
        <div>
          <h2 className="text-headline-sm text-on-surface mb-2">Which part of I-77 in Virginia this page covers</h2>
          <p className="text-body-md text-secondary leading-relaxed">
            Interstate 77 runs from Columbia, South Carolina to Cleveland, Ohio. This page covers its first 15
            miles in Virginia, from the North Carolina line at milepost 0 to Hillsville at Exit 14, where the
            road climbs the Blue Ridge at Fancy Gap. Farther north, I-77 in Virginia runs through the Big Walker
            Mountain and East River Mountain tunnels; this site does not cover those miles, and its verdict says
            nothing about them.
          </p>
        </div>
        <div>
          <h2 className="text-headline-sm text-on-surface mb-2">Why this page splits the corridor</h2>
          <p className="text-body-md text-secondary leading-relaxed">
            Our segment records put the road near 1,400 feet at the state line and near 2,800 feet at Exit 8, so one line for the whole
            corridor can hide a restriction at one end. The segments on this site follow the exits: the state
            line to Lambsburg at the foot, Lambsburg up to Fancy Gap, and the plateau run to Hillsville on top.
            The top status bar shows the worst of the three. The{" "}
            <Link href="/compare" className="text-primary font-semibold hover:underline">comparison page</Link>{" "}
            puts the three side by side, and the{" "}
            <Link href="/mount-airy-to-hillsville" className="text-primary font-semibold hover:underline">route page</Link>{" "}
            reads them as one drive. The mountain itself has its own page: the{" "}
            <Link href="/fancy-gap" className="text-primary font-semibold hover:underline">Fancy Gap page</Link>.
          </p>
        </div>
      </section>

      <div className="mt-10">
        <StormAlerts />
      </div>

      <FaqBlock faqs={faqs} />

      <AdSlot slot="lowerPage" />

      <p className="text-xs text-secondary mt-10">{SITE.dataCredit}</p>
    </main>
  );
}
