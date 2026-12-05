// Chain control page, in the master's /chains pattern: H1 with
// the guide crosslink, the speakable live status paragraph, the
// live segment list, and the questions drivers ask. The content
// is Virginia's real winter traction system, stated honestly:
// this page asserts no statewide law (B-99, Dec 5, 2026: "no chain
// laws anywhere in the state" was unsourced) and never invents a
// chain tier. What the page reports live is what VDOT posts: restrictions,
// advisories, variable speed limits, and closures, segment by
// segment, from the same corridor read as the verdict.

import Link from "next/link";
import SegmentRow from "@/components/SegmentRow";
import FaqBlock from "@/components/FaqBlock";
import StormAlerts from "@/components/StormAlerts";
import JsonLd from "@/components/JsonLd";
import { getCorridor } from "@/lib/feeds";
import { SEGMENTS } from "@/lib/segments";
import { corridorStatusSentence } from "@/lib/verdict";
import { webPageSchema, faqSchema, breadcrumbSchema, roadConditionSchema } from "@/lib/schema";
import { siteUrl } from "@/lib/site-config";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Chains Required on I-77? I-77 Chain Control Today | i77pass.com",
  description:
    "Are chains required on I-77 over Fancy Gap today? Live segment status from VDOT via 511 Virginia: restrictions, advisories, variable speed limits and closures, in VDOT's own words, and how to read them.",
  alternates: { canonical: siteUrl("/chains") },
  openGraph: { title: "I-77 Chain Control Today | i77pass.com", description: "Live restrictions, advisories, and winter traction status for the Fancy Gap corridor, from VDOT via 511 Virginia.", images: ["/og-image.png"] },
};

const FAQS = [
  {
    q: "Are chains required on I-77 over Fancy Gap today?",
    a: "Check the live list on this page before you leave. What can be posted today is in the live list on this page: restrictions, advisories, variable speed limits, and closures, in VDOT's own language.",
  },
  {
    q: "What does VDOT post on I-77 in winter weather?",
    a: "Restrictions, advisories, and closures, posted event by event through VDOT and 511 Virginia. On this climb the signature posting is the variable speed limit, which drops when fog cuts visibility. In winter, VDOT posts winter weather advisories, treatment and plow reports, and travel restrictions as conditions require, and closes the mountain when it has to.",
  },
  {
    q: "Should I carry chains over Fancy Gap in winter?",
    a: "No Virginia rule requires you to carry them for this drive, and there is no checkpoint where anyone will ask. Carrying chains or driving on proper winter tires is still a reasonable personal choice for the plateau segments in a posted winter storm, where snow that is rain at the state line collects on the plateau, near 2,800 feet at Fancy Gap. What the state requires is simpler: obey the posted restrictions and the variable speed limit, and do not start the climb on worn tires in a winter event.",
  },
  {
    q: "What are the truck rules on the climb in winter?",
    a: "They are set and published by VDOT, and this site reports them as published. Truck rules come as VDOT posts them: variable speed limits, high profile vehicle advisories and wind restrictions, and temporary truck guidance during crash clearance or winter events. This site shows no chain tier for trucks and never invents one, and a sign posted on the road always outranks this site.",
  },
];

export default async function ChainsPage() {
  const corridor = await getCorridor();
  const segments = SEGMENTS.map((s) => corridor.segments[s.key]);
  const sentence = corridorStatusSentence(corridor, segments);
  const combined = {
    ...corridor.combined,
    name: "North Carolina Line to Hillsville",
    statusLine:
      corridor.combined.statusWord === "STATUS UNAVAILABLE"
        ? segments[0].statusLine
        : `Interstate 77, North Carolina line to Hillsville: ${corridor.combined.statusWord.toLowerCase()} based on the worst segment right now.`,
  };

  return (
    <main className="max-w-5xl mx-auto px-4 md:px-6 pb-16">
      <JsonLd
        data={[
          webPageSchema({ path: "/chains", title: metadata.title, description: metadata.description, dateModified: corridor.fetchedAt.toISOString() }),
          roadConditionSchema({ path: "/chains", name: "Interstate 77 Chain Control and Restrictions, North Carolina Line to Hillsville", seg: combined, dateModified: corridor.fetchedAt.toISOString() }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Chain Control", path: "/chains" },
          ]),
          faqSchema(FAQS),
        ]}
      />
      <div className="flex items-start justify-between gap-4 pt-6">
        <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface">
          Chain Controls on I-77 Today
        </h1>
        <Link href="/restrictions" className="text-xs font-bold text-primary active:opacity-70 shrink-0 mt-2">
          Restrictions Guide →
        </Link>
      </div>

      <div className="mt-4 mb-8 max-w-[820px]">
        <p className="speakable-status text-body-md text-secondary leading-relaxed">
          {sentence} This page shows what VDOT posts for I-77 through 511 Virginia: restrictions, advisories,
          variable speed limits and closures, each in VDOT's own words. Every segment
          on I-77, with the restrictions and advisories VDOT posts instead, is in the live list below.
        </p>
        <p className="text-body-md text-secondary leading-relaxed mt-2">
          New to Virginia's system?{" "}
          <Link href="/restrictions" className="font-bold text-primary hover:underline">
            How restrictions and winter traction work on I-77
          </Link>{" "}
          explains the variable speed limit, fog and wind advisories, and what VDOT posts in winter instead
          of chain tiers.
        </p>
      </div>

      <section aria-label="I-77 segment status" className="mt-10">
        <h2 className="text-headline-sm text-on-surface mb-3">I-77</h2>
        <div className="space-y-3">
          {segments.map((seg) => (
            <SegmentRow key={seg.key} seg={seg} />
          ))}
        </div>
      </section>

      <section aria-label="What VDOT posts on I-77" className="mt-10 space-y-4">
        <h2 className="text-headline-sm text-on-surface">What VDOT posts on I-77</h2>
        <p className="text-body-md text-secondary leading-relaxed">
          Western passes run on chain tiers: posted levels that tell you when to chain up and what your
          vehicle needs to proceed. This site shows no chain tier for I-77, and it never makes one up. If
          VDOT posts a restriction on this corridor, it appears in the live list above in VDOT's own words,
          and a posted sign on the road always outranks this page.
        </p>
        <p className="text-body-md text-secondary leading-relaxed">
          The system here is postings. VDOT watches the climb with cameras and road weather sensors, and
          posts what the mountain is doing: a variable speed limit that drops in fog, wind advisories and
          restrictions for high profile vehicles, winter advisories with treatment and plow reports, lane
          closures for work and crashes, and full closures when the road cannot be run. Each posting is an
          event with a place and a time, and the live list above is those postings, segment by segment.
        </p>
        <p className="text-body-md text-secondary leading-relaxed">
          The winter judgment the chain tiers make for you out west stays with you here. A posted winter event on this corridor deserves the same
          respect as a chain tier: slow down, keep distance, and let the plows and the fog decide your timing.
          The standing rule is the network's rule everywhere: believe the stricter of the forecast and the
          cameras.
        </p>
      </section>

      <div className="mt-10">
        <StormAlerts />
      </div>

      <FaqBlock faqs={FAQS} />
    </main>
  );
}
