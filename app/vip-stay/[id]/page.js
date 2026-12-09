import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "../../cms/store";
import { baliToday } from "../../r/stay-data";
import { Header } from "../../interactions";
import { PublicPage } from "../../site";
import { StayIcon } from "../../stay-icon";
import { ListingFacts } from "../listing-card";
import { countryName } from "../listings";
import { BookingForm } from "./booking-form";

export const metadata = {
  title: "Request a VIP Stay",
  description: "Send a booking request directly to VIPCIRCLE.",
};

export default async function DirectStayPage({ params }) {
  const { id } = await params;
  const { showcaseCards } = await getContent("vip-stay");
  const stay = showcaseCards.find((card) => card.id === id);
  if (!stay) notFound();
  const { name, photo, rate, country, location } = stay;
  const place = location || countryName(country);
  const back = country ? `/vip-stay?country=${country.toLowerCase()}#stay-showcase` : "/vip-stay#stay-showcase";

  return (
    <PublicPage>
      <div className="direct-stay-header"><Header current="/vip-stay" /></div>
      <article className="direct-stay wide">
        <Link className="direct-stay-back" href={back}><StayIcon name="left" /> Browse stays</Link>
        <div className="direct-stay-grid">
          <div className="direct-stay-property">
            <p className="eyebrow">VIP Stay</p>
            <h1>{name}</h1>
            {place && <p className="listing-location"><StayIcon name="pin" />{place}</p>}
            <img src={photo} alt={name} fetchPriority="high" />
            <ListingFacts stay={stay} />
            <p className="direct-stay-rate">{rate ? `From ${rate} per night` : "Rate on request"}</p>
          </div>
          <BookingForm id={id} today={baliToday()} maxGuests={Number(stay.guests) || 100} />
        </div>
      </article>
    </PublicPage>
  );
}
