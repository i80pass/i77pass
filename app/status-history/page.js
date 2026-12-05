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
import { formatSpellTime } from "@/lib/segment-record";
import { SEGMENTS } from "@/lib/segments";
import { formatStamp } from "@/lib/verdict";
import { webPageSchema, faqSchema, breadcrumbSchema } from "@/lib/schema";
import { siteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";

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
    a: "The table on this page answers from our own log: how many times each segment between the North Carolina line and Hillsville was logged CLOSED or RESTRICTED, and for how long. It covers only the days the logger has run. For the road right now, read the verdict on the home page, not this history.",
  },
  {
    q: "How is this history recorded?",
    a: "Once an hour a logger reads the same VDOT feed layer that drives the verdict and writes a line when any segment's status changes. The first line is the baseline. Nothing before it was recorded, so nothing before it is shown.",
  },
  {
    q: "Why does the log not say what caused each restriction?",
    a: "The log keeps the status word for each segment and the time, not the VDOT event text. A RESTRICTED line can be a lane closure, a work zone, a speed reduction or an advisory. The alerts page shows the current events with their VDOT wording.",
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
      <p className="answer-first text-lg md:text-xl font-semibold leading-snug mt-4">
        {summary
          ? historyLead(summary)
          : "No status history has been recorded yet. The log fills in from real recorded changes, never from reconstruction."}
      </p>
      <p className="text-body-md text-secondary leading-relaxed mt-3">
        This is history, not the road today. For the live verdict, see the{" "}
        <Link href="/" className="text-primary font-semibold hover:underline">home page</Link>; for the current VDOT events, see{" "}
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
                    <td className="py-2 pr-3">{s.restrictedMs > 0 ? hoursLabel(s.restrictedMs) : "none ended yet"}</td>
                    <td className="py-2">
                      {s.longest ? `${hoursLabel(s.longest.ms)}, from ${formatSpellTime(s.longest.from)} to ${formatSpellTime(s.longest.until)}` : "none ended yet"}
                      {s.runningStatus ? ` (a ${s.runningStatus} spell was still open at the last log line)` : ""}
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
                  {e.at ? formatStamp(new Date(e.at)) : ""}
                </p>
                <div className="mt-2 space-y-1">
                  {SEGMENTS.map((meta) => {
                    const sig = e.segments?.[meta.slug];
                    if (!sig) return null;
                    return (
                      <p key={meta.key} className="text-sm text-on-surface">
                        <span className="font-bold">{meta.name}:</span> {sig}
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
            The hourly logger has not written a line yet, so there is no history to show.
          </p>
        </section>
      )}

      <FaqBlock faqs={FAQS} />
    </main>
  );
}
