"use client";

import { useEffect, useRef, useState } from "react";
import { partners } from "./content";

const sampleBrands = [
  { name: "Arunelle", style: "serif" },
  { name: "Telavora", style: "spaced" },
  { name: "Maison Veloura", style: "italic" },
  { name: "Sora Nalu", style: "bold" },
];

export default function PartnerMarquee() {
  const frame = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPlaying(!preference.matches);
    syncPreference();
    preference.addEventListener("change", syncPreference);

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(frame.current);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", syncPreference);
    };
  }, []);

  return (
    <section className="partners" aria-labelledby="partners-title">
      <h2 className="eyebrow" id="partners-title">Trusted by 100+ top hospitality brands</h2>
      <div className="partner-strip">
        <div
          className="partner-frame"
          id="partner-logo-frame"
          ref={frame}
          data-moving={playing && visible}
        >
          <div className="partner-track">
            {[false, true].map((duplicate) => (
              <div className="partner-sequence" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                <ul className="partner-logos" aria-label="Hospitality brands">
                  {partners.map(({ name, image, width }) => (
                    <li key={name} style={{ "--logo-width": `${width}px` }}>
                      <img src={`/media/${image}`} alt={name} loading="lazy" />
                    </li>
                  ))}
                </ul>
                <ul className="partner-logos" aria-label="Sample brand designs">
                  {sampleBrands.map(({ name, style }) => (
                    <li className="partner-sample" key={name}>
                      <span className={`sample-wordmark sample-wordmark-${style}`}>{name}</span>
                      <small>Sample brand</small>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <button
          className="partner-toggle"
          type="button"
          aria-controls="partner-logo-frame"
          aria-label={playing ? "Pause logo animation" : "Play logo animation"}
          data-playing={playing}
          onClick={() => setPlaying((current) => !current)}
        />
      </div>
    </section>
  );
}
