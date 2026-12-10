"use client";

// Camera Tour (PARITY, Dec 10, 2026): the i80pass homepage carries a
// Camera Tour box under its webcams, and Tracy's Dec 9 rule is that
// every page looks like i80pass. Markup and classes are copied from
// i80pass components/CameraNavigatorClient.js and the box around it
// in HighwayPageContent.js. This site has VDOT stills only, so the
// i80pass HLS video part is left out. The still is built by the grid's
// own cameraSrc (10 minute cache bucket) and drawn by the grid's own
// CamImg (lazy, with the "Camera image unavailable" panel when VDOT
// sends no picture), so the tour shows exactly what the grid card
// shows; prev and next build the URL again at the tap, which refreshes
// the bucket the way the grid does. Never next/image for live stills.
// Fewer than 2 cameras: nothing renders. Buttons wrap around at the
// ends and are always the primary #005288.
// Guarded by tests/layout-home-camera-tour.test.mjs.

import { useState } from "react";
import CamImg from "./CamImg";
import { cameraSrc } from "./CameraCard";

export default function CameraTour({ cameras }) {
  const [index, setIndex] = useState(0);
  const [moved, setMoved] = useState(false);
  if (!cameras || cameras.length < 2) return null;
  const safeIndex = Math.min(index, cameras.length - 1);
  const c = cameras[safeIndex];
  // Before any tap, use the URL the server rendered (the grid's own URL
  // for that minute), so hydration matches and the browser reuses it.
  const src = moved ? cameraSrc(c) : (c.still ?? cameraSrc(c));
  const facts = [];
  if (c.nearestMilepostMarker != null) facts.push(`Near milepost ${c.nearestMilepostMarker}`);
  if (c.elevationFt != null) facts.push(`${c.elevationFt.toLocaleString("en-US")} ft`);
  facts.push("VDOT via 511 Virginia");
  const prev = () => { setMoved(true); setIndex((i) => (i - 1 + cameras.length) % cameras.length); };
  const next = () => { setMoved(true); setIndex((i) => (i + 1) % cameras.length); };

  return (
    <div className="mt-4 rounded-2xl border border-primary/40 bg-white p-3">
      <div className="flex items-center gap-2 px-1">
        <span className="material-symbols-outlined text-[18px] text-primary">videocam</span>
        <span className="text-xs font-bold uppercase tracking-widest text-on-surface">Camera Tour</span>
      </div>
      <div className="mt-2 glass-card rounded-2xl aura-shadow overflow-hidden">
        <div className="px-4 pt-4 pb-3">
          <p className="text-sm font-bold text-on-surface">{c.location}</p>
          <p className="text-xs text-secondary mt-0.5">{facts.join(" · ")}</p>
        </div>
        <div className="flex gap-2 px-3 pt-4 pb-4">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous camera"
            style={{ background: "#005288" }}
            className="flex-1 flex items-center justify-center gap-1 py-3 rounded-xl text-white text-xs font-bold uppercase tracking-normal transition-transform active:scale-[0.98] whitespace-nowrap"
          >
            ← Previous Camera
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next camera"
            style={{ background: "#005288" }}
            className="flex-1 flex items-center justify-center gap-1 py-3 rounded-xl text-white text-xs font-bold uppercase tracking-normal transition-transform active:scale-[0.98] whitespace-nowrap"
          >
            Next Camera →
          </button>
        </div>
        <div className="relative bg-black aspect-[4/3]">
          {src ? (
            <CamImg
              key={c.key}
              src={src}
              alt={`${c.location} webcam on Interstate 77${c.nearestMilepostMarker != null ? `, near milepost marker ${c.nearestMilepostMarker}` : ""}`}
              agency="VDOT"
            />
          ) : (
            <span className="w-full aspect-[4/3] bg-surface-container flex flex-col items-center justify-center gap-1.5 px-4 text-center">
              <span className="material-symbols-outlined text-[28px] text-secondary">videocam</span>
              <span className="text-sm font-semibold text-secondary">Camera image unavailable</span>
              <span className="text-xs text-secondary">The agency feed lists no current still for this camera.</span>
            </span>
          )}
        </div>
        <div className="px-4 py-4">
          <div className="relative h-1 rounded bg-slate-200">
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-white shadow"
              style={{ background: "#003a63", left: `${(safeIndex / (cameras.length - 1)) * 100}%` }}
            />
          </div>
          <p className="text-center text-xs text-secondary mt-2">{safeIndex + 1} of {cameras.length}</p>
        </div>
      </div>
    </div>
  );
}
