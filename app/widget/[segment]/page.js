// Dormant mode (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md): the
// widget no longer shows a live status. It shows the Check current
// conditions card for the segment, linking 511 Virginia, plus the
// credit link back to the segment page. Saved and revalidated every 30
// minutes. Notes below describe the original build.
//
// Widget embed route, one per segment: a lightweight standalone
// card with the segment's live status and a visible credit link
// back to the segment page. Marked noindex in metadata and kept
// out of the sitemap, so embeds never compete with the real
// pages. The root layout still wraps embeds (header, footer, and
// bottom nav render), which is the network pattern for embed
// routes on this stack; the card itself is the embed payload.
// dynamicParams is false: an unknown segment is a real 404.

import { notFound } from "next/navigation";
import CheckConditions from "@/components/CheckConditions";
import { SEGMENTS, getSegment } from "@/lib/segments";
import { SITE } from "@/lib/site-config";

export const revalidate = 1800;
export const dynamicParams = false;

export function generateStaticParams() {
  return SEGMENTS.map((s) => ({ segment: s.slug }));
}

export async function generateMetadata({ params }) {
  const { segment: slug } = await params;
  const seg = getSegment(slug);
  if (!seg) return { robots: { index: false } };
  return {
    title: `I-77 ${seg.name} Status Widget | i77pass.com`,
    robots: { index: false, follow: false },
  };
}

export default async function WidgetPage({ params }) {
  const { segment: slug } = await params;
  const meta = getSegment(slug);
  if (!meta) notFound();
  const target = `${SITE.baseUrl}/segments/${meta.slug}`;

  return (
    <main className="max-w-xl mx-auto px-4 pb-10">
      <CheckConditions road={meta.roadName} />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-secondary">
          I-77 · {meta.name} · Mileposts {meta.mpFrom} to {meta.mpTo}
        </p>
        <a
          href={target}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-sm font-bold text-primary hover:underline"
        >
          i77pass.com
        </a>
      </div>
    </main>
  );
}
