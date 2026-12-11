// Dormant mode (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md):
// this site no longer reads or shows a live road status, so it can
// never show I-77 open when VDOT has it closed. This card sits where
// the status bar was (under the H1, before the cameras) and sends the
// driver to the official 511 Virginia report. Neutral look on purpose:
// white card, slate border, no green, amber or red. Only the official
// agency URL already in this repo (lib/site-config.js, the footer).

import { SITE } from "@/lib/site-config";

const DEFAULT_LINKS = [{ label: "511 Virginia road conditions, closures and cameras", url: SITE.officialSourceUrl }];

export default function CheckConditions({ road = "I-77", agency = SITE.officialSourceName, links = DEFAULT_LINKS, className = "" }) {
  return (
    <section
      aria-label="Check current conditions"
      data-check-conditions=""
      className={`rounded-2xl border border-slate-300 bg-white p-5 ${className}`}
    >
      <h2 className="text-lg font-bold text-slate-900">Check current conditions</h2>
      <p className="answer-first text-sm text-slate-700 leading-relaxed mt-1">
        {`For whether ${road} is open right now, and any chain or traction rules, check ${agency}'s official report before you leave.`}
      </p>
      <ul className="mt-3 space-y-1">
        {links.map((l) => (
          <li key={l.url}>
            <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-slate-900 underline">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
