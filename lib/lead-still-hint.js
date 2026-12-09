import { preload } from "react-dom";
import { cameraSrc } from "@/components/CameraCard";

// Lead camera still hint (SPEED, Dec 9, 2026; PageSpeed mobile Dec 9,
// S-489: /i-77 87, LCP 3.60 s). The first card of the hero camera strip
// is the largest element in the first screen on the homepage and /i-77,
// but the page renders it only after the VDOT and weather reads answer,
// so the browser could not start the still until then. The lead camera
// comes from the fixed registry (lib/cameras.js), not from a feed, so its
// exact URL is known at the start of the render. Called before any await,
// this puts a high priority preload in the document head, the i80pass
// method (lib/highway-hint.js), and the still loads while the reads run.
// It reads no feed and decides nothing the page shows; the card renders
// exactly as before. The URL is the card's own (cameraSrc, the same 10
// minute bucket), so the browser reuses the preloaded bytes.
export function hintLeadStill(cam) {
  try {
    const src = cam ? cameraSrc(cam) : null;
    if (!src) return null;
    preload(src, { as: "image", fetchPriority: "high" });
    return src;
  } catch {
    return null;
  }
}
