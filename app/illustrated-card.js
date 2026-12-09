export function IllustratedCard({ className, image, title, description, ...articleProps }) {
  return (
    <article className={`illustrated-card ${className}`} {...articleProps}>
      <div className="illustrated-art"><img src={image} alt="" loading="lazy" draggable={false} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
    </article>
  );
}
