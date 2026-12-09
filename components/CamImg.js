"use client";

import { useState, useEffect, useRef } from "react";

// A hot linked agency still that cannot load (qa-tickets #26 on i40pass,
// the same card template: DriveNC closed the connection and every card
// showed a broken image icon with its alt text) now shows the
// same "Camera image unavailable" panel the card already uses when the
// feed lists no still, in the same 4:3 frame, so nothing moves. A still
// that failed before hydration never reaches onError, so the frame is
// checked once after mount as well. (PARITY, Dec 9, 2026.)
export default function CamImg({ src, alt, priority = false, agency, width = 640, height = 480 }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    setFailed(false);
    const img = ref.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, [src]);

  if (failed) {
    return (
      <span data-cam-unavailable className="w-full aspect-[4/3] bg-surface-container flex flex-col items-center justify-center gap-1.5 px-4 text-center">
        <span className="material-symbols-outlined text-[28px] text-secondary">videocam</span>
        <span className="text-sm font-semibold text-secondary">Camera image unavailable</span>
        <span className="text-xs text-secondary">{agency} is not sending a picture from this camera right now.</span>
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      onError={() => setFailed(true)}
      className="w-full aspect-[4/3] object-cover bg-surface-container"
    />
  );
}
