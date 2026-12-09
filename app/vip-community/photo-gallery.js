import { Gallery } from "../interactions";
import { Heading } from "../site";

const photoPositions = [
  ["-8deg", "8%"], ["-1deg", "-7%"], ["4deg", "10%"],
  ["-3deg", "-4%"], ["7deg", "7%"], ["-4deg", "-6%"],
];

export function CommunityPhotoGallery({ content }) {
  if (!content.showcaseCards.length) return null;

  return (
    <section className="section community-photo-gallery" id="community-gallery" aria-labelledby="community-gallery-title">
      <Heading id="community-gallery-title" label={content.headingLabel} description={content.headingDescription}>
        {content.headingTitle} <em>{content.headingAccent}</em>
      </Heading>
      <Gallery className="community-photo-track" label={content.headingLabel}>
        {content.showcaseCards.map(({ id, name, photo }, index) => {
          const [angle, offset] = photoPositions[index % photoPositions.length];
          return (
            <figure key={id} className="community-photo" style={{ "--photo-angle": angle, "--photo-offset": offset }}>
              <img src={photo} alt={name} loading="lazy" />
            </figure>
          );
        })}
      </Gallery>
    </section>
  );
}
