// Dormant mode (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md):
// this page is a dated archive. The logger stopped writing on December
// 11, 2026; the line at the top says the record ends then and links
// 511 Virginia for current conditions. Saved and revalidated every 30
// minutes. Notes below describe the original build.
//
// Status history hub. The logger (scripts/log-status.mjs) starts
// at launch and appends a line whenever a segment's status
// signature changes. Until entries exist this page renders the
// honest empty state: it explains what the history will hold, and
// it does not backfill, reconstruct, or invent a single past
// status. This follows the newest sister's approach to the
// history wiring: no hosted database pointer carried over from
// the master, just the logger, its file, and this page.

import JsonLd from "@/components/JsonLd";
import FaqBlock from "@/components/FaqBlock";
import Link from "next/link";
import { getHistoryEntries } from "@/lib/history";
import { historySummary, historyLead, hoursLabel } from "@/lib/history-summary";
import { formatSpellTime, spellLabel } from "@/lib/segment-record";
import { SEGMENTS } from "@/lib/segments";
import { recordStamp } from "@/lib/record-stamp";
import { webPageSchema, faqSchema, breadcrumbSchema } from "@/lib/schema";
import { SITE, siteUrl } from "@/lib/site-config";

export const revalidate = 1800;

export const metadata = {
  title: "I-77 Fancy Gap Closure History, From Our Log | i77pass.com",
  description:
    "Every I-77 status change we logged between the North Carolina line and Hillsville: closures, restrictions and how long each lasted, segment by segment.",
  alternates: { canonical: siteUrl("/status-history") },
  openGraph: { title: "I-77 Fancy Gap Closure History | i77pass.com", description: "Every I-77 status change we logged at Fancy Gap, segment by segment.", images: ["/og-image.png"] },
};

const FAQS = [
  {
    q: "Has I-77 closed at Fancy Gap?",
    a: "The table on this page answers from our own log: how many times each segment between the North Carolina line and Hillsville was logged CLOSED or RESTRICTED, and for how long. It covers only the days the logger ran, and the record ends on December 11, 2026. For the road right now, check 511 Virginia, VDOT's official report, not this history.",
  },
  {
    q: "How is this history recorded?",
    a: "Until December 11, 2026, a logger read the VDOT feed once an hour and wrote a line when any segment's status changed. The first line is the baseline. Nothing before it was recorded, so nothing before it is shown, and nothing after December 11, 2026 was recorded either.",
  },
  {
    q: "Why does the log not say what caused each restriction?",
    a: "The log keeps the status word for each segment and the time, not the VDOT event text. A restricted line can be a lane closure, a work zone, a speed reduction or an advisory. 511 Virginia shows VDOT's current postings in VDOT's own wording.",
  },
  {
    q: "How exact are the times?",
    a: "Good to about the hour. The logger runs hourly, so a change is stamped at the first run that saw it, and a spell's length is the gap between two log lines.",
  },
];

export default function StatusHistoryPage() {
  const { enabled, entries } = getHistoryEntries(200);
  const summary = enabled ? historySummary(entries, SEGMENTS) : null;
  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webPageSchema({ path: "/status-history", title: metadata.title, description: metadata.description }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Status History", path: "/status-history" },
          ]),
          faqSchema(FAQS),
        ]}
      />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface pt-6">
        I-77 Closure History at Fancy Gap
      </h1>
      <p data-record-ends="2026-12-11" className="answer-first text-lg md:text-xl font-semibold leading-snug mt-4">
        This record ends on December 11, 2026. For current conditions, check{" "}
        <a href={SITE.officialSourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
          {SITE.officialSourceName}
        </a>
        .
      </p>
      <p className="text-body-md text-secondary leading-relaxed mt-3">
        {summary
          ? historyLead(summary)
          : "No status history was recorded. The log filled in only from real recorded changes, never from reconstruction."}{" "}
        This is history, not the road today. For how to read VDOT&apos;s postings, see{" "}
        <Link href="/alerts" className="text-primary font-semibold hover:underline">I-77 alerts</Link>.
      </p>

      {summary && (
        <section aria-label="Totals by segment" className="mt-8">
          <h2 className="text-headline-sm text-on-surface mb-3">Segment by segment</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="text-xs uppercase tracking-widest text-secondary">
                  <th className="py-2 pr-3">Segment</th>
                  <th className="py-2 pr-3">Logged CLOSED</th>
                  <th className="py-2 pr-3">Logged RESTRICTED</th>
                  <th className="py-2 pr-3">Hours RESTRICTED</th>
                  <th className="py-2">Longest RESTRICTED spell</th>
                </tr>
              </thead>
              <tbody>
                {summary.perSegment.map((s) => (
                  <tr key={s.slug} className="border-t border-outline-variant/40 align-top">
                    <td className="py-2 pr-3 font-bold">
                      <Link href={`/segments/${s.slug}`} className="text-primary hover:underline">{s.name}</Link>
                    </td>
                    <td className="py-2 pr-3">{s.closed}</td>
                    <td className="py-2 pr-3">{s.restricted}</td>
                    <td className="py-2 pr-3">{s.restrictedMs > 0 ? hoursLabel(s.restrictedMs) : "none ended"}</td>
                    <td className="py-2">
                      {s.longest ? `${hoursLabel(s.longest.ms)}, from ${formatSpellTime(s.longest.from)} to ${formatSpellTime(s.longest.until)}` : "none ended"}
                      {s.runningStatus ? ` (a ${spellLabel(s.runningStatus).toLowerCase()} spell was still open at the last log line)` : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-secondary mt-3">
            Counts are spells: one spell is a run of log lines with the same status. Hours count only spells that
            ended. Times are Eastern, from {formatSpellTime(summary.firstAt)} to {formatSpellTime(summary.lastAt)}.
          </p>
        </section>
      )}

      {enabled && entries.length > 0 ? (
        <section aria-label="Recorded status changes" className="mt-10">
          <h2 className="text-headline-sm text-on-surface mb-3">Every logged change, newest first</h2>
          <div className="space-y-3">
            {entries.map((e, i) => (
              <article key={i} className="rounded-2xl border border-outline-variant/40 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-secondary">
                  {e.at ? recordStamp(e.at) : ""}
                </p>
                <div className="mt-2 space-y-1">
                  {SEGMENTS.map((meta) => {
                    const sig = e.segments?.[meta.slug];
                    if (!sig) return null;
                    return (
                      <p key={meta.key} className="text-sm text-on-surface">
                        <span className="font-bold">{meta.name}:</span> {spellLabel(sig)}
                      </p>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section aria-label="How the history works" className="mt-8">
          <p className="text-body-md text-secondary leading-relaxed">
            The hourly logger wrote no line before the record ended, so there is no history to show.
          </p>
        </section>
      )}

      <FaqBlock faqs={FAQS} />
    </main>
  );
}
