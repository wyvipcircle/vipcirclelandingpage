import { partners } from "./content";
import { sampleBrands } from "./cms/fields";

export default function PartnerMarquee({ content }) {
  function logoList(slots, offset) {
    return slots.map(({ width, style }, index) => {
      const slot = offset + index;
      const name = content[`brand${slot}Name`];
      const image = content[`brand${slot}Image`];
      const sample = content[`brand${slot}Sample`];
      return (
        <li key={slot} className={sample || !image ? "partner-sample" : undefined} style={{ "--logo-width": `${width ?? 160}px` }}>
          {image ? <img src={image} alt={name} loading="lazy" /> : (
            <span className={`sample-wordmark sample-wordmark-${style || "serif"}`}>{name}</span>
          )}
          {sample && <small>Sample brand</small>}
        </li>
      );
    });
  }

  return (
    <section className="partners" aria-labelledby="partners-title">
      <h2 className="eyebrow" id="partners-title">{content.title}</h2>
      <div className="partner-strip">
        <div className="partner-frame">
          <div className="partner-track">
            {[false, true].map((duplicate) => (
              <div className="partner-sequence" key={String(duplicate)} aria-hidden={duplicate || undefined}>
                <ul className="partner-logos" aria-label="Hospitality brands">
                  {logoList(partners, 0)}
                </ul>
                <ul className="partner-logos" aria-label="More hospitality brands">
                  {logoList(sampleBrands, partners.length)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
