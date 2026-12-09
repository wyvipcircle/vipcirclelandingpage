export function IllustratedCard({ image, title, description }) {
  return (
    <article className="illustrated-card">
      <div className="illustrated-art"><img src={image} alt="" loading="lazy" draggable={false} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
