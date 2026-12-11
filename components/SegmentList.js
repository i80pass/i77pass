// Dormant mode (Tracy, Dec 11, 2026): the segment stack without any
// status. Each row is a plain link to the segment page with its name,
// mileposts and elevations, all from lib/segments.js. Server rendered.

import Link from "next/link";

export default function SegmentList({ segments, hrefFor }) {
  return (
    <div className="space-y-3">
      {segments.map((seg) => (
        <Link
          key={seg.key}
          href={hrefFor ? hrefFor(seg) : `/segments/${seg.slug}`}
          className="flex items-center gap-4 rounded-2xl border border-outline-variant/40 bg-white p-4 hover:shadow-md transition-shadow"
        >
          <span className="flex-1 min-w-0">
            <span className="block font-bold text-on-surface leading-tight">{seg.name}</span>
            <span className="block text-xs text-secondary mt-0.5">
              Mileposts {seg.mpFrom} to {seg.mpTo} · {seg.elevFromLabel} to {seg.elevToLabel}
            </span>
          </span>
          <span className="material-symbols-outlined text-secondary shrink-0">chevron_right</span>
        </Link>
      ))}
    </div>
  );
}
