// Alerts and closures hub. Dormant mode (Tracy, Dec 11, 2026;
// pass-network-ops/DORMANT.md): this page no longer reads the VDOT
// feed. The Check current conditions card sits at the top and sends
// drivers to 511 Virginia; the live rows, message signs, segment
// status rows and the storm alert signup are gone; our status record
// stays as a dated archive that ends on December 11, 2026; the guide
// explains how to read VDOT's postings. Saved and revalidated every
// 30 minutes.

import CheckConditions from "@/components/CheckConditions";
import FaqBlock from "@/components/FaqBlock";
import JsonLd from "@/components/JsonLd";
import { SEGMENTS } from "@/lib/segments";
import { webPageSchema, faqSchema, breadcrumbSchema } from "@/lib/schema";
import { SITE, siteUrl } from "@/lib/site-config";
import { getHistoryEntries } from "@/lib/history";
import { summarizeLog, recordSentences } from "@/lib/alerts-record";
import Link from "next/link";

export const revalidate = 1800;

export const metadata = {
  title: "Is I-77 Open? Alerts and Closures Today | i77pass.com",
  description:
    "Live I-77 status from VDOT via 511 Virginia, North Carolina line to Hillsville: closures, posted events, message signs, and our own status record.",
  alternates: { canonical: siteUrl("/alerts") },
  openGraph: { title: "I-77 Alerts and Closures | i77pass.com", description: "Live I-77 alerts and closures from VDOT via 511 Virginia.", images: ["/og-image.png"] },
};

const IS_OPEN_FAQ = {
  q: "Is I-77 open at Fancy Gap?",
  a: "This site no longer shows a live status for I-77. For whether the road is open between the North Carolina line and Hillsville, check 511 Virginia, VDOT's official report, linked at the top of this page.",
};

const FAQS = [
  {
    q: "Where do I-77 closure alerts come from?",
    a: "From VDOT, published through 511 Virginia. Closures, restrictions, and weather events are posted there by the state, and 511 Virginia is the place to read them before you drive.",
  },
  {
    q: "Does Virginia post chain control alerts for I-77?",
    a: "This page shows no chain tier and never invents one. What VDOT posts through 511 Virginia are closures, restrictions, advisories, fog and wind postings, crashes, weather events, and message sign text. If a sign on the road says otherwise, the sign wins. See the chains page for what we know and what we do not.",
  },
  {
    q: "Why is traffic stopped on I-77 south today?",
    a: "Check 511 Virginia first. Each VDOT posting there carries its direction, a milepost and the state's own sentence, so a southbound crash at a named milepost shows as exactly that. A crash can stop traffic minutes before it is posted, so also check the cameras for the segment you are about to drive.",
  },
  {
    q: "Does a closed lane mean I-77 is closed?",
    a: "No. A lane or shoulder closure, a work zone, or a ramp closure narrows or slows the road; a closure of the road, a whole direction, or all lanes is what stops you. Both mean slow down and expect a stop; only a full closure means you cannot get through.",
  },
];

export default function AlertsPage() {
  const { entries } = getHistoryEntries(5000);
  const record = summarizeLog(entries, SEGMENTS);
  const recordLines = recordSentences(record);
  const faqs = [IS_OPEN_FAQ];
  if (record) {
    faqs.push({ q: "Has I-77 closed at Fancy Gap recently?", a: `${recordLines.join(" ")} Our record ends on December 11, 2026.` });
  }
  faqs.push(...FAQS);

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webPageSchema({ path: "/alerts", title: metadata.title, description: metadata.description }),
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
        <CheckConditions road="I-77 over Fancy Gap" />
      </div>

      <section aria-label="Our I-77 record" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">Our I-77 record</h2>
        <p data-record-ends="2026-12-11" className="text-body-md text-on-surface leading-relaxed mb-3">
          This record ends on December 11, 2026. For current conditions, check{" "}
          <a href={SITE.officialSourceUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold hover:underline">
            {SITE.officialSourceName}
          </a>
          .
        </p>
        {record ? (
          <div className="rounded-2xl border border-outline-variant/40 bg-white p-5 space-y-2">
            {recordLines.map((line) => (
              <p key={line} className="text-body-md text-on-surface leading-relaxed">{line}</p>
            ))}
            <p className="text-body-md text-secondary leading-relaxed">
              Our logger read VDOT&apos;s feed and wrote a line each time a segment&apos;s status changed. RESTRICTED
              meant VDOT had an event posted on that segment, from a crash to a work zone, not that the road was shut.
              This is what our logger saw, not a full list of every VDOT posting. Every line is on the{" "}
              <Link href="/status-history" className="text-primary font-semibold hover:underline">status history page</Link>.
            </p>
          </div>
        ) : (
          <p className="text-body-md text-secondary leading-relaxed">
            Our status log has no entries to show, so this page has no record to report.
          </p>
        )}
      </section>

      <section aria-label="Why traffic stops on I-77" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">Why traffic stops on I-77 today, and how to read it here</h2>
        <div className="space-y-3 text-body-md text-on-surface leading-relaxed">
          <p>
            Many searches that reach this page ask why traffic is stopped. 511 Virginia answers the why in
            VDOT&apos;s own words: each posting carries a direction (Northbound or Southbound, in the route label
            the state publishes as I-77N or I-77S), a milepost when VDOT gives one, and a public sentence. A crash,
            a disabled vehicle, a work zone, or a weather event each reads differently, so the posting tells you what
            kind of stop you are in, not only that there is one.
          </p>
          <p>
            Read the milepost against the segments. Virginia mileposts 0 to 4.5 are the North
            Carolina line to Lambsburg, where Exit 1 at VA 620 is the first Virginia exit. Mileposts 4.5 to 9 are the
            Lambsburg to Fancy Gap climb, with Exit 8 at US 52 and the Blue Ridge Parkway at the top. Mileposts 9 to 15
            run across the plateau to Exit 14 at Hillsville, US 58 and US 221. A southbound backup near milepost 7 and
            one near milepost 13 are different problems with different ways around them.
          </p>
          <p>
            The words matter. A lane or shoulder closed, a work zone, fog, a reduced or variable speed limit, or an
            advisory narrows or slows the road. A ramp closure
            counts as a restriction on the segment, not a closed interstate. A full closure is a posting that closes
            the road, a whole direction, or all lanes.
          </p>
          <p>
            A posting can lag a fresh crash by minutes, so before
            you commit to the climb, open the{" "}
            <Link href="/live-feed" className="text-primary font-semibold hover:underline">live camera feed</Link> for
            the segment ahead, and see how the three segments differ on the{" "}
            <Link href="/compare" className="text-primary font-semibold hover:underline">segment comparison</Link>.
          </p>
        </div>
      </section>

      <FaqBlock faqs={faqs} />

      <p className="text-xs text-secondary mt-10">{SITE.dataCredit}</p>
    </main>
  );
}
