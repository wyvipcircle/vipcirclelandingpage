"use client";

import { useEffect, useRef, useState } from "react";

export function HeroSlideshow({ photos }) {
  const images = useRef([]);
  const [{ current, previous }, setSlide] = useState({ current: 0, previous: -1 });

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let active = 0;
    const timer = window.setInterval(() => {
      if (document.hidden || motion.matches) return;

      for (let offset = 1; offset < photos.length; offset += 1) {
        const next = (active + offset) % photos.length;
        const image = images.current[next];
        if (!image?.complete || !image.naturalWidth) continue;

        setSlide({ current: next, previous: active });
        active = next;
        break;
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [photos.length]);

  return (
    <div className="hero-slides" aria-hidden="true">
      {photos.map((src, index) => (
        <img key={src} ref={(node) => { images.current[index] = node; }} src={src} alt=""
          fetchPriority={index === 0 ? "high" : "low"}
          data-slide={index === current ? "current" : index === previous ? "previous" : undefined} />
      ))}
    </div>
  );
}
