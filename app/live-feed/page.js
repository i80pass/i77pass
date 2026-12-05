// Live feed hub: the corridor's cameras as a feed, grouped by
// segment, over the corridor verdict. The master's live feed
// carries the same title family as its cameras page; here the
// feed is the fast scanning surface and the cameras index is the
// reference surface. All stills show on this page because a feed
// page is the full list surface for scanning, grouped so no
// single grid runs long; segment pages and the homepage follow
// the camera count rule.

import Link from "next/link";
import VerdictBar from "@/components/VerdictBar";
import CameraCard from "@/components/CameraCard";
import FaqBlock from "@/components/FaqBlock";
import JsonLd from "@/components/JsonLd";
import { getCorridor } from "@/lib/feeds";
import { SEGMENTS } from "@/lib/segments";
import { camerasForSegment, CAMERA_COUNT } from "@/lib/cameras";
import { corridorStatusSentence } from "@/lib/verdict";
import { webPageSchema, faqSchema, cameraListSchema, breadcrumbSchema } from "@/lib/schema";
import { SITE, siteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "I-77 Live Camera Feed: Fancy Gap, Virginia | i77pass.com",
  description:
    "The live I-77 camera feed: VDOT stills in driving order from the North Carolina line to Hillsville, grouped by segment and concentrated on the Fancy Gap climb, with the corridor's current status from VDOT via 511 Virginia.",
  alternates: { canonical: siteUrl("/live-feed") },
  openGraph: { title: "I-77 Live Camera Feed | i77pass.com", description: "VDOT cameras on I-77 in driving order, with live corridor status.", images: ["/og-image.png"] },
};

const FAQS = [
  {
    q: "Is this feed really live?",
    a: "The stills are the current VDOT frames served from the 511 Virginia feed, refreshed as the agency updates them, and the status banner is read from the live state event feed. On the camera pages the still is what this site carries; most corridor cameras also stream live video on 511 Virginia itself.",
  },
  {
    q: "Where are the cameras concentrated?",
    a: "On the climb. VDOT runs the densest set of cameras between mileposts 4.3 and 8.7, on the climb to Fancy Gap, with more at the state line, the summit, and across the plateau to Hillsville.",
  },
  {
    q: "How many VDOT cameras are on I-77 at Fancy Gap?",
    a: "Twenty two in our copy of the VDOT camera registry, from milepost 0.1 at the North Carolina line to milepost 15 at Hillsville: seven from the state line to Lambsburg, seven on the climb from Lambsburg to Fancy Gap, and eight on the plateau to Hillsville.",
  },
  {
    q: "Which cameras cover the climb up to Fancy Gap?",
    a: "The seven between milepost 4.9 and milepost 8.7, in the Lambsburg to Fancy Gap segment, where our segment records put the road at about 1,900 feet below and about 2,800 feet at the top. Five of the seven carry a northbound label.",
  },
  {
    q: "What do the Northbound and Southbound labels mean?",
    a: "They are VDOT's own labels for each camera site, carried as written: 11 northbound, 9 southbound, one in the median, and one, at milepost 0.1, with no label. The label names the side of the road the camera is listed on, not where it is pointed at that moment.",
  },
  {
    q: "How current is each photo?",
    a: "The page asks 511 Virginia for each still when it loads, and the image link rolls over every 10 minutes so a browser does not keep showing an old copy. How often a camera takes a new frame is up to VDOT.",
  },
];

export default async function LiveFeedPage() {
  const corridor = await getCorridor();
  const segments = SEGMENTS.map((s) => corridor.segments[s.key]);
  const combined = {
    ...corridor.combined,
    name: "North Carolina Line to Hillsville",
    statusLine:
      corridor.combined.statusWord === "STATUS UNAVAILABLE"
        ? segments[0].statusLine
        : `Interstate 77, North Carolina line to Hillsville: ${corridor.combined.statusWord.toLowerCase()} based on the worst segment right now.`,
  };
  const sentence = corridorStatusSentence(corridor, segments);

  // One segment's feed section. The first segment's cameras sit
  // directly under the verdict bar (the master's hard rule: no
  // text between the status block and the first camera); the
  // status sentence and the feed intro follow that first grid.
  const feedSection = (meta) => {
    const cams = camerasForSegment(meta.key);
    if (!cams.length) {
      return (
        <section key={meta.key} aria-label={`Feed, ${meta.name}`} className="mt-10">
          <h2 className="text-headline-sm text-on-surface mb-3">{meta.name}</h2>
          <p className="text-body-md text-secondary leading-relaxed rounded-2xl border border-outline-variant/40 bg-white p-5">
            No cameras listed on this segment yet. Its live status is the segment row on the homepage, built from the VDOT event feed.
          </p>
        </section>
      );
    }
    return (
      <section key={meta.key} aria-label={`Feed, ${meta.name}`} className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">
          {meta.name} <span className="text-secondary text-base font-semibold">({cams.length})</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cams.map((cam) => (
            <CameraCard key={cam.slug} cam={cam} />
          ))}
        </div>
      </section>
    );
  };

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webPageSchema({ path: "/live-feed", title: metadata.title, description: metadata.description, dateModified: corridor.fetchedAt.toISOString() }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Live Feed", path: "/live-feed" },
          ]),
          ...(camerasForSegment(2).length ? [cameraListSchema(camerasForSegment(2).slice(0, 3), "I-77 Live Feed, the Fancy Gap Climb")] : []),
          faqSchema(FAQS),
        ]}
      />
      <div className="flex items-center gap-4 pt-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/i77-shield.webp" alt="Interstate 77 shield" width={72} height={72} className="w-[72px] h-[72px] shrink-0" />
        <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">
          I-77 Live Camera Feed
        </h1>
      </div>
      <div className="mt-4">
        <VerdictBar seg={combined} fetchedAt={corridor.fetchedAt} label="Interstate 77 current status" />
      </div>

      {feedSection(SEGMENTS[0])}

      <p className="answer-first text-lg md:text-xl font-semibold leading-snug mt-10">{sentence}</p>
      <p className="text-body-md text-secondary leading-relaxed mt-3">
        {CAMERA_COUNT ? `${CAMERA_COUNT} VDOT stills in driving order, grouped by segment. The climb run is the dense part, because the climb is where the weather happens.` : "VDOT stills in driving order, grouped by segment. The climb run is the dense part, because the climb is where the weather happens."}
      </p>

      {SEGMENTS.slice(1).map(feedSection)}

      <section aria-label="Reading the feed mile by mile" className="mt-12 space-y-3">
        <h2 className="text-headline-sm text-on-surface">Reading the feed, milepost by milepost</h2>
        <p className="text-body-md text-secondary leading-relaxed">
          The 15 mileposts from the North Carolina line to Hillsville carry 22 frames, so most gaps are under a
          mile. The widest are 1.3 miles, from milepost 0.6 to 1.9 near the state line and from 13.7 to 15 at
          the Hillsville end. The tightest pair stand a tenth of a mile apart at mileposts 3.3 and 3.4, one
          listed northbound and one southbound, which makes them the quickest side by side check of both
          directions near the foot of the mountain.
        </p>
        <p className="text-body-md text-secondary leading-relaxed">
          Northbound, the climb frames follow the state line run: mileposts 4.9 to 8.7, five of them labeled northbound,
          from about 1,900 feet to about 2,800. Southbound drivers start on the plateau, where five of the eight
          frames between mileposts 9.7 and 15 are labeled southbound, then drop through the same climb frames in
          reverse. If the frames near Fancy Gap look white or gray and the ones at the state line look clear,
          trust the status bar and the posted VDOT events over the clear pictures: a camera shows one spot,
          and the verdict covers the whole segment.
        </p>
        <p className="text-body-md text-secondary leading-relaxed">
          Each frame has its own page on the{" "}
          <Link href="/cameras" className="font-bold text-primary hover:underline">camera index</Link>. For the climb in
          detail, see{" "}
          <Link href="/fancy-gap" className="font-bold text-primary hover:underline">Fancy Gap</Link>; for what VDOT has
          posted right now, the{" "}
          <Link href="/alerts" className="font-bold text-primary hover:underline">I-77 alerts</Link>; and for how
          postings work, the{" "}
          <Link href="/restrictions" className="font-bold text-primary hover:underline">restrictions page</Link>.
        </p>
      </section>

      <FaqBlock faqs={FAQS} />

      <p className="text-xs text-secondary mt-10">{SITE.dataCredit}</p>
    </main>
  );
}
