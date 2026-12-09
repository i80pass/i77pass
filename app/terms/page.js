// Terms of Use (AdSense legal page backlog, Dec 2, 2026): the
// site had a privacy policy and a contact page but no terms.
// Plain terms for a conditions site, in the same numbered
// section pattern as this site's privacy policy: the data is
// official data republished as received, it comes with no
// guarantee, posted signs and officers override the site, and
// the site is not affiliated with VDOT.

import Link from "next/link";
import { SITE, siteUrl } from "@/lib/site-config";
import { LEGAL_LEAD, LEGAL_MIDDLE, LEGAL_END } from "@/lib/legal-terms";

export const metadata = {
  title: "Terms of Use | i77pass.com",
  description:
    "Terms of use for i77pass.com: I-77 conditions data comes from VDOT via 511 Virginia and is provided as is with no guarantee, posted signs and officers always govern, and the site is not an official source.",
  alternates: { canonical: siteUrl("/terms") },
};

export default function TermsPage() {
  return (
    <main className="max-w-3xl mx-auto px-4 md:px-6 pb-16">
      <h1 className="text-display-lg-mobile md:text-display-lg text-on-surface pt-6">Terms of Use</h1>
      <p className="text-body-md text-secondary mt-2">Last Updated: December 8, 2026</p>

      <p className="text-body-md text-secondary leading-relaxed mt-6">
        These terms are short on purpose. The one that matters most for a conditions site is in the second
        section: the data here is official data republished as received, it carries no guarantee, and the sign
        on the road always wins. See also the{" "}
        <Link href="/privacy" className="text-primary underline hover:opacity-75">
          privacy policy
        </Link>
        .
      </p>

      {LEGAL_LEAD.map((s) => (
        <div key={s.heading}>
          <h2 className="text-headline-md font-bold text-on-surface mt-10 mb-3">{s.heading}</h2>
          {s.body.map((t, i) => (
            <p key={i} className="text-body-md text-secondary leading-relaxed">{t}</p>
          ))}
        </div>
      ))}
      <h2 className="text-headline-md font-bold text-on-surface mt-10 mb-3">1. Using This Site</h2>
      <p className="text-body-md text-secondary leading-relaxed">
        i77pass.com is a free road conditions site for drivers on Interstate 77 in Virginia, from the North
        Carolina line to Hillsville, over Fancy Gap, published by Bright Red Design LLC. By using the site you
        accept these terms. The site is for planning a drive. Never use it while you are the one driving:
        check before you leave, or have a passenger check.
      </p>

      <h2 className="text-headline-md font-bold text-on-surface mt-10 mb-3">2. The Data Is Provided As Is</h2>
      <p className="text-body-md text-secondary leading-relaxed mb-4">
        The conditions, restrictions, closures, and camera images on this site come from an official source,
        the Virginia Department of Transportation (VDOT) via 511 Virginia, with weather from the National
        Weather Service, and are republished as the agency reports them. That data is provided as is, with no
        guarantee that it is accurate, complete, or current at the moment you read it. Feeds lag, reports
        change, and a page can only show the newest read it has. When a feed cannot be trusted, the page says
        the status is unavailable rather than guessing.
      </p>
      <p className="text-body-md text-secondary leading-relaxed">
        Road conditions can change faster than any feed, and Fancy Gap fog can close in within minutes. The
        posted sign, the restriction in force, and the instruction of any officer on the road govern your
        drive, and they override anything this site shows, every time, without exception.
      </p>

      <h2 className="text-headline-md font-bold text-on-surface mt-10 mb-3">3. Not an Official Source</h2>
      <p className="text-body-md text-secondary leading-relaxed">
        i77pass.com is not affiliated with VDOT, 511 Virginia, the Virginia State Police, or any government
        agency, and nothing on this site is an official notice. For the official record, use 511 Virginia at
        511.vdot.virginia.gov. In an emergency, call 911.
      </p>

      <h2 className="text-headline-md font-bold text-on-surface mt-10 mb-3">4. Content and Ownership</h2>
      <p className="text-body-md text-secondary leading-relaxed">
        The writing and design on this site belong to Bright Red Design LLC unless a page says otherwise.
        Camera images and feed data belong to the agencies that publish them. You may link to any page here.
        Republishing the writing or the design as your own is not permitted.
      </p>

      <h2 className="text-headline-md font-bold text-on-surface mt-10 mb-3">5. Privacy and Changes</h2>
      <p className="text-body-md text-secondary leading-relaxed">
        How the site handles data about visitors is covered by the{" "}
        <Link href="/privacy" className="text-primary underline hover:opacity-75">
          privacy policy
        </Link>
        , which is part of these terms. These terms may be updated as the site changes; the version on this
        page is the current one, and continuing to use the site after an update means accepting it.
      </p>

      {LEGAL_MIDDLE.map((s) => (
        <div key={s.heading}>
          <h2 className="text-headline-md font-bold text-on-surface mt-10 mb-3">{s.heading}</h2>
          {s.body.map((t, i) => (
            <p key={i} className="text-body-md text-secondary leading-relaxed">{t}</p>
          ))}
        </div>
      ))}
      {LEGAL_END.map((s) => (
        <div key={s.heading}>
          <h2 className="text-headline-md font-bold text-on-surface mt-10 mb-3">{s.heading}</h2>
          {s.body.map((t, i) => (
            <p key={i} className="text-body-md text-secondary leading-relaxed">{t}</p>
          ))}
        </div>
      ))}
    </main>
  );
}
