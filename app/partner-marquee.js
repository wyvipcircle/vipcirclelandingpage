import { brandSlots } from "./cms/fields";

export default function PartnerMarquee({ content }) {
  function logoList() {
    return brandSlots.map(({ style }, slot) => {
      const name = content[`brand${slot}Name`];
      const image = content[`brand${slot}Image`];
      const sample = content[`brand${slot}Sample`];
      return (
        <li key={slot} className={sample || !image ? "partner-sample" : undefined}>
          {image ? <img src={image} alt={name} loading="lazy" /> : (
            <span className={`sample-wordmark sample-wordmark-${style || "serif"}`}>{name}</span>
          )}
          {sample && <small>Sample brand</small>}
        </li>
      );
    });
  }

  return (
    <section className="partners" id="partners-title" aria-label="Hospitality partners">
      <div className="partner-strip">
        <div className="partner-track">
          <ul className="partner-logos">{logoList()}</ul>
          <ul className="partner-logos" aria-hidden="true" inert>{logoList()}</ul>
        </div>
      </div>
    </section>
  );
}
