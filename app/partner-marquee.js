import { partners } from "./content";

const sampleBrands = [
  { name: "Arunelle", style: "serif" },
  { name: "Telavora", style: "spaced" },
  { name: "Maison Veloura", style: "italic" },
  { name: "Sora Nalu", style: "bold" },
];

export default function PartnerMarquee() {
  return (
    <section className="partners" aria-labelledby="partners-title">
      <h2 className="eyebrow" id="partners-title">Trusted by 100+ top hospitality brands</h2>
      <div className="partner-strip">
        <div className="partner-frame">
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
      </div>
    </section>
  );
}
