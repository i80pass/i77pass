// Shutdown page: owns the "I-77 shutdown" and "is I-77 closed
// today" query cluster. Dormant mode (Tracy, Dec 11, 2026;
// pass-network-ops/DORMANT.md): no live status read. The Check
// current conditions card sends drivers to 511 Virginia; the live
// closures list and segment rows are gone; the editorial on what a
// shutdown is, why this mountain shuts down and what to do stays.
// Saved and revalidated every 30 minutes.

import Link from "next/link";
import CheckConditions from "@/components/CheckConditions";
import FaqBlock from "@/components/FaqBlock";
import JsonLd from "@/components/JsonLd";
import { webPageSchema, faqSchema, breadcrumbSchema } from "@/lib/schema";
import { siteUrl } from "@/lib/site-config";

export const revalidate = 1800;
export const metadata = {
  title: "I-77 Shutdown Today: Is I-77 Closed at Fancy Gap? | i77pass.com",
  description:
    "I-77 closure status over Fancy Gap, Virginia, from VDOT posts via 511 Virginia, with the corridor's closure history and what to do when it shuts.",
  alternates: { canonical: siteUrl("/shutdown") },
  openGraph: { title: "I-77 Shutdown and Closures Today | i77pass.com", description: "Is I-77 closed today? Shutdown and closure status for I-77 over Fancy Gap, Virginia, from VDOT via 511 Virginia.", images: ["/og-image.png"] },
};

const FAQS = [
  {
    q: "Is I-77 closed today at Fancy Gap?",
    a: "This site no longer shows a live closure status. For whether I-77 is closed between the North Carolina line and Hillsville, check 511 Virginia, VDOT's official report, linked at the top of this page. Fog can still stop traffic without a posted closure, so read the cameras as well.",
  },
  {
    q: "What is the difference between a closure, a lane closure, and a restriction?",
    a: "A closure (a shutdown) means the through lanes are shut in at least one direction. A lane closure closes one lane and keeps traffic moving, slowly. A restriction limits how or what you can drive, like a lowered variable speed limit or a high profile vehicle restriction in wind. Read each VDOT posting for which of the three it is.",
  },
  {
    q: "Why does I-77 shut down at Fancy Gap?",
    a: "Fog pileups first: on March 31, 2013, 95 vehicles were involved in 17 separate crashes in fog near Fancy Gap, as Virginia State Police reported. Winter storms shut it when the plateau ices faster than crews can treat it. Serious crashes on the grade shut a direction while they clear, because there is little shoulder to move them to. Work zones close lanes on a schedule VDOT posts in advance.",
  },
  {
    q: "What is the detour when I-77 is shut down at Fancy Gap?",
    a: "There is no short one. US 52 is a slow two lane mountain road that shares the fog. The interstate reroute runs via I-81 and I-26, or I-40, adding hours. For most closures, which clear in hours, waiting at Hillsville, Exit 8, or Mount Airy is the practical answer. Follow VDOT's posted detour when one is signed.",
  },
  {
    q: "Where do I find I-77 shutdown and closure information?",
    a: "On 511 Virginia, VDOT's official report: incidents, work zones, and message signs on Interstate 77, posted by the state. This site's own log of what that feed showed is on the status history page, and it ends on December 11, 2026.",
  },
];

export default function ShutdownPage() {
  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webPageSchema({ path: "/shutdown", title: metadata.title, description: metadata.description }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Shutdown and Closures", path: "/shutdown" },
          ]),
          faqSchema(FAQS),
        ]}
      />
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface pt-6">
        I-77 Shutdown and Closures Today
      </h1>
      <div className="mt-4">
        <CheckConditions road="I-77 over Fancy Gap" />
      </div>

      <section aria-label="What counts as an I-77 shutdown" className="mt-10 space-y-4">
        <h2 className="text-headline-sm text-on-surface">What counts as an I-77 shutdown</h2>
        <p className="text-body-md text-secondary leading-relaxed">
          A shutdown means what drivers mean by it: the through lanes of Interstate 77 are closed in at least
          one direction on the Fancy Gap corridor, between the North Carolina line and Hillsville. A direction
          closed for a crash, both directions closed for a pileup or a winter event, or a full closure for
          emergency work all count.
        </p>
        <p className="text-body-md text-secondary leading-relaxed">
          A lane closure is not a shutdown. Neither is a restriction, like a lowered variable speed limit in
          fog or a high profile vehicle restriction in wind, and neither is an advisory. The distinctions
          matter on this mountain more than most, because fog can make the road effectively impassable at
          speed while it remains legally open: then the lowered speed signs and white cameras are the answer,
          not a closure posting.
        </p>
      </section>

      <section aria-label="Where shutdown information comes from" className="mt-10 space-y-4">
        <h2 className="text-headline-sm text-on-surface">Where shutdown and closure information comes from</h2>
        <p className="text-body-md text-secondary leading-relaxed">
          VDOT posts closures for Interstate 77 on 511 Virginia: incidents, work zones and message signs, on
          the state&apos;s own map. That is the place to check before you drive. Our own{" "}
          <Link href="/status-history" className="text-primary font-semibold hover:underline">status history page</Link>{" "}
          keeps the log of what that feed showed until December 11, 2026, and the{" "}
          <Link href="/alerts" className="text-primary font-semibold hover:underline">alerts page</Link>{" "}
          explains how to read a VDOT posting.
        </p>
      </section>

      <section aria-label="Why I-77 shuts down at Fancy Gap" className="mt-10 space-y-4">
        <h2 className="text-headline-sm text-on-surface">Why I-77 shuts down at Fancy Gap</h2>
        <p className="text-body-md text-secondary leading-relaxed">
          Fog is the historic cause. On March 31, 2013, 95 vehicles were involved in 17 separate crashes
          within about a one mile span near Fancy Gap, in fog, and three people died, as Virginia State
          Police reported the next day. A multi vehicle pileup on a mountain
          grade with limited shoulders is an hours long closure by physics, not by anyone's choice.
        </p>
        <p className="text-body-md text-secondary leading-relaxed">
          Winter is the second cause: the plateau segments freeze first, snow crosses the crest while the
          valley is still raining, and VDOT will close the mountain rather than let traffic stack up on ice on
          a grade. The third cause is the ordinary crash in the wrong place: on the climb there is often
          nowhere to put a wreck except in a lane, and a lane blocked on the grade behind slow trucks becomes a
          direction stopped, then a direction closed.
        </p>
      </section>

      <section aria-label="What to do when I-77 is shut down" className="mt-10 space-y-4">
        <h2 className="text-headline-sm text-on-surface">What to do when I-77 is shut down</h2>
        <p className="text-body-md text-secondary leading-relaxed">
          If you have not started: wait. Hillsville, Fancy Gap, and Mount Airy all have fuel, food, and lodging,
          and most closures here clear in hours. If you are already in the queue: stay in your vehicle unless
          directed otherwise, keep the lane clear for emergency vehicles, and do not follow other drivers onto
          local roads you do not know in the weather that closed an interstate. If you must reroute, use
          VDOT&apos;s posted detour or an interstate reroute via I-81, and budget hours, not minutes. Check 511
          Virginia before you rejoin: VDOT posts the reopening there.
        </p>
      </section>

      <FaqBlock faqs={FAQS} />
    </main>
  );
}
