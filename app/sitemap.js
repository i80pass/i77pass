import { SITE } from "@/lib/site-config";
import { CAMERAS } from "@/lib/cameras";
import { SEGMENTS } from "@/lib/segments";
import { TOWNS } from "@/lib/towns";

export const revalidate = 3600;

// Every indexable URL on the site. Widget embed routes are
// noindex and are deliberately absent. No lastModified is emitted
// (Dec 5, 2026, as on i80pass and bigbearroads): every entry used to
// carry the time the sitemap was generated, so all 48 URLs claimed to
// change every hour and Google learns to ignore a lastmod that is
// never accurate. Leaving it out is the honest signal; Next still
// revalidates this route hourly.
const STATIC_PATHS = [
  "/",
  "/i-77",
  "/fancy-gap",
  "/mount-airy-to-hillsville",
  "/compare",
  "/chains",
  "/restrictions",
  "/shutdown",
  "/cameras",
  "/live-feed",
  "/alerts",
  "/status-history",
  "/partner",
  "/about",
  "/privacy",
  "/contact",
  "/terms",
  "/site-map",
];

export default function sitemap() {
  const entries = STATIC_PATHS.map((path) => ({
    url: `${SITE.baseUrl}${path === "/" ? "" : path}`,
    changeFrequency: path === "/" || path === "/i-77" ? "hourly" : "daily",
    priority: path === "/" ? 1 : 0.8,
  }));
  for (const seg of SEGMENTS) {
    entries.push({
      url: `${SITE.baseUrl}/segments/${seg.slug}`,
      changeFrequency: "hourly",
      priority: 0.9,
    });
  }
  for (const town of TOWNS) {
    entries.push({
      url: `${SITE.baseUrl}/weather/${town.slug}`,
      changeFrequency: "daily",
      priority: 0.6,
    });
  }
  for (const cam of CAMERAS) {
    entries.push({
      url: `${SITE.baseUrl}/cameras/${cam.slug}`,
      changeFrequency: "daily",
      priority: 0.5,
    });
  }
  return entries;
}
