import { brandSlots } from "./cms/fields";

export default function PartnerMarquee({ content }) {
  const brands = brandSlots.flatMap(({ style }, slot) => {
    const name = content[`brand${slot}Name`];
    if (!name || content[`brand${slot}Sample`]) return [];
    return [{ name, style, image: content[`brand${slot}Image`] }];
  });
  if (!brands.length) return null;

  const repeats = Math.ceil(7 / brands.length);
  function logoList() {
    return Array.from({ length: repeats }, (_, copy) => brands.map(({ name, image, style }, index) => (
      <li key={`${copy}-${index}`} className={!image ? "partner-sample" : undefined}
        aria-hidden={copy > 0 || undefined} data-partner-repeat={copy > 0 || undefined}>
        {image ? <img src={image} alt={name} loading="lazy" /> : (
          <span className={`sample-wordmark sample-wordmark-${style || "serif"}`}>{name}</span>
        )}
      </li>
    )));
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
