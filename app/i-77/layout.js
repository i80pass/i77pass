import { CAMERAS } from "@/lib/cameras";
import { hintLeadStill } from "@/lib/lead-still-hint";

// /i-77 segment layout (SPEED, Dec 9, 2026): starts the lead camera still
// in the document head while the page waits on its weather read (see
// lib/lead-still-hint.js). It awaits nothing and renders no markup of its
// own, so the page shows exactly what it did before.
export default function I77Layout({ children }) {
  hintLeadStill(CAMERAS[0]);
  return children;
}
