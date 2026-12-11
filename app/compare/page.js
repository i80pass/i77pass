// Dormant mode (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md): no
// live status read. The Check current conditions card takes the
// verdict's place; each card keeps its facts and drops the status chip,
// status line and posted event count. Saved and revalidated every 30
// minutes. Notes below describe the original build.
//
// Comparison page: the three segments side by side with a computed
// live verdict line, mirroring the master's comparison pattern.
// One card per segment with its live status, mileposts, elevation
// span, camera count (computed from the registry), and junctions,
// under a corridor verdict computed from the same read.

import Link from "next/link";
import CheckConditions from "@/components/CheckConditions";
import FaqBlock from "@/components/FaqBlock";
import JsonLd from "@/components/JsonLd";
import { SEGMENTS } from "@/lib/segments";
import { camerasForSegment, CAMERA_COUNT } from "@/lib/cameras";
import { webPageSchema, faqSchema, breadcrumbSchema } from "@/lib/schema";
import { siteUrl } from "@/lib/site-config";

export const revalidate = 1800;
export const metadata = {
  title: "I-77 Segments Compared: Fancy Gap Side by Side | i77pass.com",
  description:
    "All three I-77 segments side by side: live status, mileposts, elevations, camera counts, and junctions for the state line, Lambsburg, Fancy Gap, and Hillsville.",
  alternates: { canonical: siteUrl("/compare") },
  openGraph: { title: "I-77 Segments Compared | i77pass.com", description: "The three I-77 Fancy Gap segments side by side with live status.", images: ["/og-image.png"] },
};

export default function ComparePage() {
  const busiest = SEGMENTS.reduce((a, b) => (camerasForSegment(b.key).length > camerasForSegment(a.key).length ? b : a), SEGMENTS[0]);

  const faqs = [
    {
      q: "Which I-77 segment closes most often?",
      a: "The climb segment, Lambsburg to Fancy Gap. It takes the fog pileups, the fog and wind restrictions, and the crash closures that follow from the grade. The plateau segment closes in winter storms, and the foot segment closes least, usually for crashes spilling down from the climb.",
    },
    {
      q: "Which segment has the most cameras?",
      a: CAMERA_COUNT
        ? `${busiest.name}, with ${camerasForSegment(busiest.key).length} of the corridor's ${CAMERA_COUNT} VDOT cameras. The climb segments carry most of the corridor's cameras between them, because the climb is where the weather needs watching.`
        : "The climb segments: VDOT concentrates its cameras on the steep miles where the fog forms.",
    },
    {
      q: "Which segment climbs the most?",
      a: "Lambsburg to Fancy Gap, mileposts 4.5 to 9. Our segment records put Lambsburg near 1,900 feet and Fancy Gap near 2,800 feet, the biggest change of the three segments. That climb is why fog, truck speed splits, and brake heat rule the middle of this drive.",
    },
  ];

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webPageSchema({ path: "/compare", title: metadata.title, description: metadata.description }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Compare the Segments", path: "/compare" },
          ]),
          faqSchema(faqs),
        ]}
      />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface pt-6">
        I-77 Segments Compared
      </h1>
      <div className="mt-4">
        <CheckConditions road="I-77 over Fancy Gap" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-10">
        {SEGMENTS.map((meta) => {
          const cams = camerasForSegment(meta.key);
          const gain = meta.elevToFt != null && meta.elevFromFt != null ? meta.elevToFt - meta.elevFromFt : null;
          return (
            <article key={meta.key} className="rounded-2xl border border-outline-variant/40 bg-white p-5 flex flex-col">
              <h2 className="font-black text-on-surface text-lg leading-tight">{meta.name}</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-secondary">Mileposts</dt>
                  <dd className="font-semibold text-on-surface">{meta.mpFrom} to {meta.mpTo} ({meta.mpTo - meta.mpFrom} mi)</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-secondary">Elevation span</dt>
                  <dd className="font-semibold text-on-surface">{meta.elevToFt != null ? `${meta.elevFromFt.toLocaleString("en-US")} to ${meta.elevToFt.toLocaleString("en-US")} ft` : `${meta.elevFromFt.toLocaleString("en-US")} ft at the south end`}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-secondary">Elevation change, driving north</dt>
                  <dd className="font-semibold text-on-surface">{gain == null ? "Not listed" : `${gain >= 0 ? "+" : ""}${gain.toLocaleString("en-US")} ft`}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-secondary">Cameras</dt>
                  <dd className="font-semibold text-on-surface">{cams.length}</dd>
                </div>
              </dl>
              <p className="text-sm text-secondary leading-relaxed mt-3 flex-1">{meta.intro}</p>
              <Link
                href={`/segments/${meta.slug}`}
                className="mt-4 inline-flex items-center gap-1 font-semibold text-primary hover:underline"
              >
                Open the segment page
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </Link>
            </article>
          );
        })}
      </div>

      <section aria-label="How to use this comparison" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-2">How to use this page</h2>
        <p className="text-body-md text-secondary leading-relaxed">
          Read it top to bottom as the drive itself, the state line at the start of your trip and Hillsville at the end.
          When VDOT posts a problem on 511 Virginia, find its milepost in these cards. If it sits in the middle
          card, the problem is the climb, and no departure time fixes fog, only waiting or rerouting does. If it
          sits in the first or last card, the problem is an approach or the plateau, and it may clear before you
          reach it. The elevation change column is the weather story in one
          number: the segments that climb toward Fancy Gap are the ones where fog lives.
        </p>
      </section>

      <FaqBlock faqs={faqs} />
    </main>
  );
}
