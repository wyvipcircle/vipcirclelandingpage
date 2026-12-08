"use client";

import { useState, useSyncExternalStore } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(callback) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function HeroVideo({ src, poster }) {
  const reducedMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => true,
  );
  const [failed, setFailed] = useState(false);
  if (reducedMotion || failed) return null;

  return <video src={src} poster={poster} autoPlay muted loop playsInline aria-hidden="true" onError={() => setFailed(true)} />;
}
