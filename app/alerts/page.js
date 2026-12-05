// Alerts and closures hub: a real page, not a signup shell. The
// corridor verdict first, then live rows from the state feeds when
// it is connected (alerts, all events, message signs), the honest
// state when it is not, segment rows for closures by segment, and
// the storm alert signup closing the page, as the Gold Standard
// requires of this hub.

import VerdictBar from "@/components/VerdictBar";
import SegmentRow from "@/components/SegmentRow";
import EventsList from "@/components/EventsList";
import StormAlerts from "@/components/StormAlerts";
import FaqBlock from "@/components/FaqBlock";
import JsonLd from "@/components/JsonLd";
import { getCorridor } from "@/lib/feeds";
import { SEGMENTS } from "@/lib/segments";
import { corridorStatusSentence } from "@/lib/verdict";
import { webPageSchema, faqSchema, roadConditionSchema, breadcrumbSchema } from "@/lib/schema";
import { SITE, siteUrl } from "@/lib/site-config";
import { getHistoryEntries } from "@/lib/history";
import { summarizeLog, recordSentences } from "@/lib/alerts-record";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Is I-77 Open? Alerts and Closures Today | i77pass.com",
  description:
    "Live I-77 status from VDOT via 511 Virginia, North Carolina line to Hillsville: closures, posted events, message signs, and our own status record.",
  alternates: { canonical: siteUrl("/alerts") },
  openGraph: { title: "I-77 Alerts and Closures | i77pass.com", description: "Live I-77 alerts and closures from VDOT via 511 Virginia.", images: ["/og-image.png"] },
};

const IS_OPEN_FAQ = {
  q: "Is I-77 open at Fancy Gap?",
  a: "The bar at the top of this page answers that from VDOT's live feed, segment by segment, from the North Carolina line to Hillsville. It reads OPEN, RESTRICTED or CLOSED from what VDOT posts, and STATUS UNAVAILABLE when the feed does not answer. Missing data is never shown as open.",
};

const FAQS = [
  {
    q: "Where do I-77 closure alerts come from?",
    a: "From VDOT, published through 511 Virginia. Closures, restrictions, and weather events are posted there by the state and read by this page as they are posted. When the feed is not answering, this page says so rather than showing a quiet, empty list that looks like an all clear.",
  },
  {
    q: "How do I get I-77 Fancy Gap alerts by email?",
    a: "Sign up at the bottom of this page. Get told when the mountain changes: closures, fog events, major delays, and reopenings on I-77 between the North Carolina line and Hillsville, and nothing else. The signup is handled through Resend, and every alert email carries an unsubscribe link.",
  },
  {
    q: "Does Virginia post chain control alerts for I-77?",
    a: "This page shows no chain tier and never invents one. Alerts here are what VDOT posts through 511 Virginia: closures, restrictions, advisories, fog and wind postings, crashes, weather events, and message sign text. If a sign on the road says otherwise, the sign wins. See the chains page for what we know and what we do not.",
  },
  {
    q: "Why is traffic stopped on I-77 south today?",
    a: "Look at the live rows on this page first. Each one is a VDOT posting with its direction, milepost and the state's own sentence, so a southbound crash at a named milepost shows as exactly that. If the rows are empty and the bar reads OPEN, VDOT had nothing posted when we last read the feed; a crash can stop traffic minutes before it is posted, so check the cameras for the segment you are about to drive.",
  },
  {
    q: "Does a closed lane mean I-77 is closed?",
    a: "No. A lane or shoulder closure, a work zone, or a ramp closure shows here as RESTRICTED. CLOSED is reserved for postings that close the road, a whole direction, or all lanes. Both mean slow down and expect a stop; only CLOSED means you cannot get through.",
  },
];

export default async function AlertsPage() {
  const corridor = await getCorridor();
  const { entries } = getHistoryEntries(5000);
  const record = summarizeLog(entries, SEGMENTS);
  const recordLines = recordSentences(record);
  const faqs = [IS_OPEN_FAQ];
  if (record) {
    faqs.push({ q: "Has I-77 closed at Fancy Gap recently?", a: recordLines.join(" ") });
  }
  faqs.push(...FAQS);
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

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webPageSchema({ path: "/alerts", title: metadata.title, description: metadata.description, dateModified: corridor.fetchedAt.toISOString() }),
          roadConditionSchema({ path: "/alerts", name: "I-77 Alerts and Closures", seg: combined, dateModified: corridor.fetchedAt.toISOString() }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Alerts and Closures", path: "/alerts" },
          ]),
          faqSchema(faqs),
        ]}
      />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface pt-6">
        Is I-77 Open? Alerts and Closures
      </h1>
      <div className="mt-4">
        <VerdictBar seg={combined} fetchedAt={corridor.fetchedAt} label="Interstate 77 current status" />
      </div>
      <p className="answer-first text-lg md:text-xl font-semibold leading-snug mt-5">{sentence}</p>

      {!corridor.ok && (
        <section aria-label="Feed status" className="mt-8">
          <p className="text-body-md text-secondary leading-relaxed rounded-2xl border border-outline-variant/40 bg-white p-5">
            The live VDOT feed is not answering, so no alerts, closures, or sign text can be listed here.
            That is a statement about the feed, not about the road: check 511 Virginia directly before you
            drive. When the feed answers again, this page carries the state&apos;s live rows with no
            other change.
          </p>
        </section>
      )}

      {corridor.alerts.length > 0 && (
        <section aria-label="State alerts" className="mt-10">
          <h2 className="text-headline-sm text-on-surface mb-3">State alerts</h2>
          <div className="space-y-3">
            {corridor.alerts.map((a) => (
              <article key={a.id} className="rounded-2xl border border-amber-300/60 bg-amber-50 p-4">
                <h3 className="font-bold text-on-surface">{a.headline}</h3>
                {a.description && <p className="text-sm text-secondary leading-relaxed mt-1">{a.description}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      <section aria-label="All events" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">Closures and events, live rows</h2>
        <EventsList
          events={corridor.combined.events}
          emptyText={
            corridor.ok
              ? "VDOT posts no events on I-77 on this corridor right now. No closures, no restrictions, no weather events."
              : "No live rows yet, because the VDOT feed is not answering."
          }
        />
      </section>

      {corridor.signs.length > 0 && (
        <section aria-label="Message signs" className="mt-10">
          <h2 className="text-headline-sm text-on-surface mb-3">Message signs on I-77</h2>
          <div className="space-y-3">
            {corridor.signs.map((s) => (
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

      <section aria-label="Closures by segment" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">Status by segment</h2>
        <div className="space-y-3">
          {segments.map((seg) => (
            <SegmentRow key={seg.key} seg={seg} />
          ))}
        </div>
      </section>

      <section aria-label="Our I-77 record" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">Our I-77 record</h2>
        {record ? (
          <div className="rounded-2xl border border-outline-variant/40 bg-white p-5 space-y-2">
            {recordLines.map((line) => (
              <p key={line} className="text-body-md text-on-surface leading-relaxed">{line}</p>
            ))}
            <p className="text-body-md text-secondary leading-relaxed">
              Our logger reads VDOT&apos;s feed and writes a line each time a segment&apos;s status changes. RESTRICTED
              means VDOT had an event posted on that segment, from a crash to a work zone, not that the road was shut.
              This is what our logger saw, not a full list of every VDOT posting. Every line is on the{" "}
              <Link href="/status-history" className="text-primary font-semibold hover:underline">status history page</Link>.
            </p>
          </div>
        ) : (
          <p className="text-body-md text-secondary leading-relaxed">
            Our status log has no entries to show right now, so this page has no record to report.
          </p>
        )}
      </section>

      <section aria-label="Why traffic stops on I-77" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">Why traffic stops on I-77 today, and how to read it here</h2>
        <div className="space-y-3 text-body-md text-on-surface leading-relaxed">
          <p>
            Many searches that reach this page ask why traffic is stopped. The live rows above answer the why in
            VDOT&apos;s own words: each posting carries a direction (Northbound or Southbound, read from the route label
            the state publishes), a milepost when VDOT gives one, and the public sentence 511 Virginia shows. A crash,
            a disabled vehicle, a work zone, or a weather event each reads differently, so the row tells you what kind of
            stop you are in, not only that there is one.
          </p>
          <p>
            We sort each posting into the segment its mileposts fall in. Virginia mileposts 0 to 4.5 are the North
            Carolina line to Lambsburg, where Exit 1 at VA 620 is the first Virginia exit. Mileposts 4.5 to 9 are the
            Lambsburg to Fancy Gap climb, with Exit 8 at US 52 and the Blue Ridge Parkway at the top. Mileposts 9 to 15
            run across the plateau to Exit 14 at Hillsville, US 58 and US 221. A southbound backup near milepost 7 and
            one near milepost 13 are different problems with different ways around them, and the segment rows keep them
            apart.
          </p>
          <p>
            The words matter. RESTRICTED means VDOT has something posted on that segment that narrows or slows the road: a
            lane or shoulder closed, a work zone, fog, a reduced or variable speed limit, or an advisory. A ramp closure
            counts as a restriction on the segment, not a closed interstate. CLOSED appears only when the posting closes
            the road, a whole direction, or all lanes. STATUS UNAVAILABLE means the feed did not answer or our data is
            too old to trust, and it never means the road is fine.
          </p>
          <p>
            Message signs are read from the same 511 host. A blank sign is left off; a sign with text shows here as
            the state wrote it. Our status log starts on November 25, 2026, and the record
            below counts how often each segment moved off OPEN. A posting can lag a fresh crash by minutes, so before
            you commit to the climb, open the{" "}
            <Link href="/live-feed" className="text-primary font-semibold hover:underline">live camera feed</Link> for
            the segment ahead, and compare all three on the{" "}
            <Link href="/compare" className="text-primary font-semibold hover:underline">segment comparison</Link>.
          </p>
        </div>
      </section>

      <FaqBlock faqs={faqs} />

      <div className="mt-10">
        <StormAlerts />
      </div>

      <p className="text-xs text-secondary mt-10">{SITE.dataCredit}</p>
    </main>
  );
}
