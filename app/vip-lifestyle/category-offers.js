"use client";

import { useRef, useState } from "react";
import { StayIcon } from "../stay-icon";
import { lifestylePackageGallery } from "../vip-stay/activity-gallery";
import { ExperienceGallery } from "../vip-stay/experience-gallery";
import { ActivityCalendar } from "../vip-stay/activity-calendar";
import { lifestyleCategoryHref } from "./categories";
import { PackageInclusions } from "./package-inclusions";

const packagePhotos = offer => [...new Set([offer.image, ...(offer.gallery ?? [])].filter(Boolean))];

export function CategoryOffers({ providers, packages, sample, vendorSelection, category, today, campaign, bookable = true, vendorPhotos }) {
  const [selectedProvider, selectProvider] = useState(providers[0]);
  const visiblePackages = vendorSelection && selectedProvider
    ? packages.filter((offer) => offer.provider === selectedProvider) : packages;
  const [chosenPackage, setChosenPackage] = useState(null);
  const [date, setDate] = useState("");
  const dialog = useRef(null);

  function chooseDate(offer) {
    setChosenPackage(offer);
    setDate("");
    dialog.current.showModal();
  }

  return <>
    {!campaign && <section className="lifestyle-providers" aria-labelledby="lifestyle-providers-title">
      <h2 id="lifestyle-providers-title">Local providers</h2>
      {(sample || vendorSelection) && providers.length > 0 ? <fieldset className="lifestyle-provider-list" aria-labelledby="lifestyle-providers-title">
        {providers.map((provider) => <label key={provider}>
          <input type="radio" name="lifestyle-provider" value={provider}
            checked={selectedProvider === provider} onChange={() => selectProvider(provider)} />
          <span className="lifestyle-provider-mark">{provider}</span>
        </label>)}
      </fieldset> : providers.length > 0 ? <ul className="lifestyle-provider-list">
        {providers.map((provider) => <li className="lifestyle-provider-mark" key={provider}>{provider}</li>)}
      </ul> : <p className="lifestyle-directory-note">Providers will appear here once published.</p>}
    </section>}

    <section id="lifestyle-packages" className="lifestyle-packages" aria-labelledby="lifestyle-packages-title">
      <h2 id="lifestyle-packages-title">Packages</h2>
      {visiblePackages.length === 0 && <p className="lifestyle-directory-note">Packages will appear here once published.</p>}
      <div className="lifestyle-package-list">
        {visiblePackages.map((offer) => <article className="lifestyle-package" key={offer.id}>
          {offer.gallery?.length ? <ExperienceGallery name={offer.name} photos={packagePhotos(offer)}/>
            : offer.image && <img src={offer.image} alt="" loading="lazy" />}
          <div className="lifestyle-package-copy">
            {(offer.provider || (sample && selectedProvider)) && <p className="eyebrow">{offer.provider || selectedProvider}</p>}
            <h3>{offer.name}</h3>
            {offer.optionDetails && <p className="lifestyle-package-description">{offer.optionDetails}</p>}
            {offer.description && <p className="lifestyle-package-description">{offer.description}</p>}
            <PackageInclusions includes={offer.includes} />
          </div>
          {offer.rate && <p className="lifestyle-package-rate">{offer.rate}</p>}
          {bookable && <button className="lifestyle-package-choose" type="button" aria-haspopup="dialog"
            aria-label={`Choose date for ${offer.name}`} onClick={() => chooseDate(offer)}>
            Choose date <StayIcon name="arrow" />
          </button>}
        </article>)}
      </div>

      <dialog className="activity-dialog lifestyle-date-dialog" ref={dialog} aria-labelledby="lifestyle-date-title"
        onClose={() => { if (!dialog.current.open) setChosenPackage(null); }}>
        <header>
          <div><p className="eyebrow">VIP Lifestyle</p><h2 id="lifestyle-date-title">{chosenPackage?.name || "Choose a date"}</h2></div>
          <form method="dialog"><button type="submit" className="trip-icon-button" aria-label="Close calendar"><StayIcon name="close" /></button></form>
        </header>
        {chosenPackage && <form action={`${lifestyleCategoryHref(category)}/checkout`} method="get">
          {campaign && <input type="hidden" name="campaign" value={campaign} />}
          <input type="hidden" name="package" value={chosenPackage.id} />
          <input type="hidden" name="date" value={date} />
          {sample && selectedProvider && <input type="hidden" name="provider" value={selectedProvider} />}
          <div className="activity-dialog-content">
            <ExperienceGallery key={chosenPackage.id} name={chosenPackage.name}
              {...(chosenPackage.gallery?.length ? {photos:packagePhotos(chosenPackage)}
                : lifestylePackageGallery(category, packages.indexOf(chosenPackage), [chosenPackage.image, ...(vendorPhotos ?? [])]))} />
            <section className="activity-date-section" aria-labelledby="lifestyle-calendar-title">
              <h3 id="lifestyle-calendar-title">Choose a date</h3>
              <ActivityCalendar key={chosenPackage.id} firstDate={today} date={date} onChange={setDate} />
            </section>
          </div>
          <footer>
            <button type="submit" className="button button-primary" disabled={!date}>Continue to checkout <StayIcon name="arrow" /></button>
          </footer>
        </form>}
      </dialog>
    </section>
  </>;
}
