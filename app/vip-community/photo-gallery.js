import { EditorialSlide } from "../editorial-slide";
import { Gallery } from "../interactions";
import { Heading } from "../site";

export function CommunityPhotoGallery({ content }) {
  if (!content.showcaseCards.length) return null;

  return (
    <section className="section editorial-gallery" id="community-gallery" aria-labelledby="community-gallery-title">
      <Heading id="community-gallery-title" label={content.headingLabel} description={content.headingDescription}>
        {content.headingTitle} <em>{content.headingAccent}</em>
      </Heading>
      <Gallery className="editorial-track" label={content.headingLabel}>
        {content.showcaseCards.map(({ id, name, photo }, index) => (
          <EditorialSlide key={id} index={index}>
            <img src={photo} alt={name} loading="lazy" draggable={false} />
          </EditorialSlide>
        ))}
      </Gallery>
    </section>
  );
}
