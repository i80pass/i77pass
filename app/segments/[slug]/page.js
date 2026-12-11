// Dormant mode (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md): no
// live status reads. The Check current conditions card takes the
// verdict box's place, segment rows are plain links, the live events,
// road weather stations and road conditions report are gone, and our
// record stays as dated history. Saved and revalidated every 30
// minutes. Notes below describe the original build.
//
// One page per I-77 segment, each its own mini site in the
// master's corridor page pattern, in the master's block order:
// H1, the verdict box, then the segment's cameras directly
// under the verdict with nothing between them (the master's
// hard rule), then the answer first status sentence and intro,
// the corridor status list with this segment's events folded
// into it, the Road Conditions checker, the weather block,
// storm alerts, original editorial sections, checkpoints and
// junctions, and FAQs with FAQPage schema. dynamicParams is
// false: an unknown segment slug is a real 404.

import Link from "next/link";
import { notFound } from "next/navigation";
import CheckConditions from "@/components/CheckConditions";
import SegmentList from "@/components/SegmentList";
import CameraStrip from "@/components/CameraStrip";
import CameraTour from "@/components/CameraTour";
import { cameraSrc } from "@/components/CameraCard";
import WeatherBlock from "@/components/WeatherBlock";
import FaqBlock from "@/components/FaqBlock";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/JsonLd";
import { getBlockWeather } from "@/lib/weather";
import { SEGMENTS, getSegment } from "@/lib/segments";
import { camerasForSegment } from "@/lib/cameras";
import { getHistoryEntries } from "@/lib/history";
import { segmentSpells, segmentRecordSentences, spellLabel, spellSpan } from "@/lib/segment-record";
import { webPageSchema, faqSchema, cameraListSchema, breadcrumbSchema, placeSchema } from "@/lib/schema";
import { SITE, siteUrl } from "@/lib/site-config";

export const revalidate = 1800;
export const dynamicParams = false;

export function generateStaticParams() {
  return SEGMENTS.map((s) => ({ slug: s.slug }));
}

// Titles for the searches these segments answer, built from our
// segment record (Dec 4, 2026 build outs). Other segments keep the
// default title.
const TITLES = {
  "fancy-gap-to-hillsville": "Hillsville VA Road Conditions on I-77 Today",
  "state-line-to-lambsburg": "I-77 at the NC Virginia Line: Road Conditions Today",
};
const H1S = {
  "fancy-gap-to-hillsville": "Hillsville, VA Road Conditions on I-77",
  "state-line-to-lambsburg": "I-77 Road Conditions at the NC Virginia Line",
};
const pageTitle = (seg) => `${TITLES[seg.slug] || `I-77 ${seg.name} Road Conditions Today`} | i77pass.com`;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const seg = getSegment(slug);
  if (!seg) return {};
  const title = pageTitle(seg);
  const description = `Live I-77 conditions, closures, restrictions and webcams, ${seg.name}, Virginia mileposts ${seg.mpFrom} to ${seg.mpTo}, from VDOT via 511 Virginia.`;
  return {
    title,
    description,
    alternates: { canonical: siteUrl(`/segments/${seg.slug}`) },
    openGraph: { title, description, images: ["/og-image.png"] },
  };
}

const MIDPOINTS = {
  1: [36.59, -80.74],
  2: [36.65, -80.72],
  3: [36.72, -80.75],
};

// The corridor weather points for the master weather block, with
// the segment's own town preselected in the switcher.
const WEATHER_POINTS = [
  { name: "Mount Airy", slug: "mount-airy", lat: 36.4995, lon: -80.6073 },
  { name: "Cana", slug: "cana", lat: 36.5833, lon: -80.6681 },
  { name: "Fancy Gap", slug: "fancy-gap", lat: 36.6681, lon: -80.7017 },
  { name: "Hillsville", slug: "hillsville", lat: 36.7622, lon: -80.7345 },
];
const SEGMENT_TOWN = { 1: "cana", 2: "fancy-gap", 3: "hillsville" };

export default async function SegmentPage({ params }) {
  const { slug } = await params;
  const meta = getSegment(slug);
  if (!meta) notFound();

  const cameras = camerasForSegment(meta.key);
  const weather = await getBlockWeather(WEATHER_POINTS);
  const log = getHistoryEntries(1000);
  const spells = log.enabled ? segmentSpells(log.entries, meta.slug) : [];
  const recordLines = log.enabled ? segmentRecordSentences(log.entries, meta.name, meta.slug) : [];
  const recentSpells = spells.slice(-8).reverse();
  const recordFaq = recordLines.length
    ? [{ q: `What does our log show for ${meta.name}?`, a: `${recordLines.join(" ")} This is history from our own hourly log of the VDOT feed, which ended on December 11, 2026. For current conditions, check 511 Virginia, linked at the top of this page.` }]
    : [];
  const faqs = [
    ...meta.faqs,
    ...recordFaq,
  ];
  const [midLat, midLon] = MIDPOINTS[meta.key] || [35.85, -83.0];

  const tourCameras = [...new Map(cameras.map((c) => [c.registryId ?? c.slug, c])).entries()].map(([key, c]) => ({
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
          webPageSchema({ path: `/segments/${meta.slug}`, title: pageTitle(meta), description: meta.intro }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "I-77", path: "/i-77" },
            { name: meta.name, path: `/segments/${meta.slug}` },
          ]),
          placeSchema({ name: `Interstate 77, ${meta.name}`, lat: midLat, lon: midLon, elevationFt: meta.elevToFt, description: meta.intro }),
          faqSchema(faqs),
          ...(cameras.length ? [cameraListSchema(cameras, `I-77 Webcams, ${meta.name}`)] : []),
        ]}
      />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface pt-6">
        {H1S[meta.slug] || `I-77 Road Conditions: ${meta.name}`}
      </h1>
      <div className="mt-4">
        <CheckConditions road={meta.roadName} />
      </div>
      <CameraStrip
        cameras={cameras}
        heading={`I-77 webcams, ${meta.name}`}
        sub={
          cameras.length
            ? `${cameras.length} VDOT ${cameras.length === 1 ? "camera" : "cameras"} on this segment, in driving order. Still images from 511 Virginia.`
            : undefined
        }
        seeAllHref="/cameras"
        emptyText="No cameras are listed on this segment yet. The camera inventory for this corridor is pulled from the 511 Virginia registry. This page will never dress up another segment's camera as one of its own."
      />
      {/* Camera Tour like the i80pass homepage: every camera in the
          camera block above, in driving order, deduplicated; the still is
          the grid's own URL. */}
      <CameraTour cameras={tourCameras} />

      <p className="text-body-md text-secondary leading-relaxed mt-10">{meta.intro}</p>

      <AdSlot slot="belowCameras" />

      <section aria-label="I-77 segments" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">I-77 segment by segment</h2>
        <SegmentList segments={SEGMENTS} />
        <p className="text-sm text-secondary mt-3">
          Driving the whole route? See the{" "}
          <Link href="/mount-airy-to-hillsville" className="text-primary font-semibold hover:underline">Mount Airy to Hillsville route page</Link>.
        </p>
      </section>

      {recordLines.length > 0 && (
        <section aria-label="Our record for this segment" className="mt-10">
          <h2 className="text-headline-sm text-on-surface mb-2">Our record for {meta.name}</h2>
          <p className="text-body-md text-secondary leading-relaxed">{recordLines.join(" ")}</p>
          {recentSpells.length > 0 && (
            <ul className="mt-3 space-y-2">
              {recentSpells.map((s) => (
                <li key={s.from} className="rounded-2xl border border-outline-variant/40 bg-white p-3 text-sm text-secondary">
                  <span className="font-bold text-on-surface">{spellLabel(s.status)}</span>{" "}
                  {spellSpan(s)}
                </li>
              ))}
            </ul>
          )}
          <p className="text-xs text-secondary mt-2">
            History from our hourly log of the VDOT feed, newest first, the last {recentSpells.length} shown. This record ends on December 11, 2026; for current conditions, check 511 Virginia. The full corridor record is on the <Link href="/alerts" className="text-primary font-semibold hover:underline">I-77 alerts page</Link>.
          </p>
        </section>
      )}

      <WeatherBlock towns={weather} initialSlug={SEGMENT_TOWN[meta.key]} />

      <section aria-label="About this segment" className="mt-10 space-y-6">
        {meta.sections.map((s) => (
          <div key={s.h}>
            <h2 className="text-headline-sm text-on-surface mb-2">{s.h}</h2>
            <p className="text-body-md text-secondary leading-relaxed">{s.body}</p>
          </div>
        ))}
      </section>

      <section aria-label="Checkpoints and junctions" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">Checkpoints and junctions</h2>
        <div className="space-y-3">
          {meta.junctions.map((j) => (
            <div key={j.label} className="rounded-2xl border border-outline-variant/40 bg-white p-4 flex gap-4">
              <span className="shrink-0 px-2.5 py-1 h-fit rounded-full bg-primary text-white text-xs font-black">MP {j.mp}</span>
              <span>
                <span className="block font-bold text-on-surface">{j.label}</span>
                <span className="block text-sm text-secondary mt-0.5">{j.note}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <FaqBlock faqs={faqs} />

      <AdSlot slot="lowerPage" />

      <p className="text-xs text-secondary mt-10">{SITE.dataCredit}</p>
    </main>
  );
}
