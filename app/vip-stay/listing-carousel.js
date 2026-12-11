"use client";

import { useEffect, useRef, useState } from "react";

const rotationInterval = 2500;

function advance(track, direction, reducedMotion) {
  const step = track.firstElementChild?.offsetWidth + parseFloat(getComputedStyle(track).columnGap);
  const limit = track.scrollWidth - track.clientWidth;
  if (!step || limit <= 1) return;

  const position = track.scrollLeft;
  const wraps = direction > 0 ? position >= limit - 2 : position <= 2;
  const next = wraps ? (direction > 0 ? 0 : limit) : Math.round(position / step) * step + direction * step;
  track.scrollTo({ left: Math.max(0, Math.min(limit, next)), behavior: reducedMotion || wraps ? "instant" : "smooth" });
}

export function ListingCarousel({ children }) {
  const viewport = useRef(null);
  const lastInteraction = useRef(0);
  const [overflow, setOverflow] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const track = viewport.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function updateMotion() { setReducedMotion(motion.matches); }
    function measure() { setOverflow(track.scrollWidth > track.clientWidth + 2); }

    updateMotion();
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    motion.addEventListener("change", updateMotion);
    return () => {
      resize.disconnect();
      motion.removeEventListener("change", updateMotion);
    };
  }, [children]);

  useEffect(() => {
    if (!overflow || reducedMotion) return;
    const track = viewport.current;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .2 });
    observer.observe(track);
    const timer = window.setInterval(() => {
      if (visible && !document.hidden && !track.matches(":focus-within") &&
        performance.now() - lastInteraction.current >= rotationInterval) {
        advance(track, 1, false);
      }
    }, rotationInterval);
    return () => { observer.disconnect(); clearInterval(timer); };
  }, [overflow, reducedMotion]);

  function move(direction) {
    lastInteraction.current = performance.now();
    advance(viewport.current, direction, reducedMotion);
  }

  return <div className="stay-carousel">
    <div className="stay-carousel-track" ref={viewport} role="region" aria-label="VIP Stay gallery" tabIndex={overflow ? 0 : undefined}
      onTouchStart={() => { lastInteraction.current = performance.now(); }}
      onTouchEnd={() => { lastInteraction.current = performance.now(); }}
      onWheel={(event) => {
        if (event.deltaX || event.shiftKey) lastInteraction.current = performance.now();
      }}
      onKeyDown={(event) => {
        if (!overflow || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }}>
      {children}
    </div>
  </div>;
}
