import { StayVideoPreview } from "./stay-interactions";
import { httpsUrl } from "../stay-data";

export function RecommendedBy({ creator, poster }) {
  if (!creator) return null;
  const photo = /^\/(?![\/\\])[^\\]+$/.test(creator.photo_url || "") ? creator.photo_url : httpsUrl(creator.photo_url);
  const video = httpsUrl(creator.video_url);
  return <section className="campaign-recommendation" aria-label={`Recommended by ${creator.name}`}>
    <div>
      {photo ? <img src={photo} alt="" width="48" height="48" loading="lazy" referrerPolicy="no-referrer" />
        : <span className="campaign-recommendation-initial" aria-hidden="true">{creator.name.trim().charAt(0).toUpperCase()}</span>}
      <div><p className="eyebrow">Recommended by</p><strong>{creator.name}</strong>{creator.handle && <p>{creator.handle}</p>}</div>
    </div>
    {creator.recommendation && <blockquote>{creator.recommendation}</blockquote>}
    {video && <StayVideoPreview url={video} poster={poster} creator={creator.name} />}
  </section>;
}

export function CampaignAvailability({ campaign, today }) {
  if (campaign.bookable) return null;
  return <p className="campaign-availability" role="status">
    {campaign.starts_on > today ? `Booking through this campaign opens on ${campaign.starts_on} (Bali time).`
      : campaign.ends_on < today ? "This campaign has ended." : "Booking is currently unavailable through this campaign."}
  </p>;
}
