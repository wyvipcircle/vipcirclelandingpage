const positions = [
  ["-8deg", "8%"], ["-1deg", "-7%"], ["4deg", "10%"],
  ["-3deg", "-4%"], ["7deg", "7%"], ["-4deg", "-6%"],
];

export function EditorialSlide({ index, caption, children }) {
  const [angle, offset] = positions[index % positions.length];
  return (
    <div className="editorial-slide">
      <figure className="editorial-print" style={{ "--photo-angle": angle, "--photo-offset": offset }}>
        <div className="editorial-media">{children}</div>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    </div>
  );
}
