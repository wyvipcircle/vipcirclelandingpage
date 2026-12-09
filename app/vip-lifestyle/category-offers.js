"use client";

import { useState } from "react";
import { StayIcon } from "../stay-icon";

export function CategoryOffers({ providers, packages, preview, photo }) {
  const [selectedProvider, selectProvider] = useState(providers[0]);
  return <>
    <section className="lifestyle-providers" aria-labelledby="lifestyle-providers-title">
      <h2 id="lifestyle-providers-title">Local providers</h2>
      {preview && <p className="lifestyle-directory-note" id="lifestyle-provider-help">
        Choose a provider to preview the same three packages.
      </p>}
      {preview && providers.length > 0 ? <fieldset className="lifestyle-provider-list"
        aria-labelledby="lifestyle-providers-title" aria-describedby="lifestyle-provider-help">
        {providers.map((provider) => <label key={provider}>
          <input type="radio" name="lifestyle-provider" value={provider}
            checked={selectedProvider === provider} onChange={() => selectProvider(provider)} />
          <span className="lifestyle-provider-mark">{provider}</span>
        </label>)}
      </fieldset> : providers.length > 0 ? <ul className="lifestyle-provider-list">
        {providers.map((provider) => <li className="lifestyle-provider-mark" key={provider}>{provider}</li>)}
      </ul> : <p className="lifestyle-directory-note">Providers will appear here once published.</p>}
    </section>

    <section id="lifestyle-packages" className="lifestyle-packages" aria-labelledby="lifestyle-packages-title">
      <h2 id="lifestyle-packages-title">Packages</h2>
      {preview && <p className="lifestyle-directory-note" role="status">
        {selectedProvider ? `Preview with ${selectedProvider}. ` : "Package preview. "}Availability to be confirmed.
      </p>}
      {packages.length === 0 && <p className="lifestyle-directory-note">Packages will appear here once published.</p>}
      <div className="lifestyle-package-list">
        {packages.map(({ name, provider, description, rate, url, image }, index) => <article className="lifestyle-package" key={index}>
          <img src={image || photo} alt="" loading="lazy" />
          <div className="lifestyle-package-copy">
            {provider && <p className="eyebrow">{provider}</p>}
            <h3>{name}</h3>
            {description && <p>{description}</p>}
            {(rate || url) && <div className="lifestyle-package-actions">
              {rate && <p>{rate}</p>}
              {url && <a className="button button-primary" href={url}>View package <StayIcon name="external" /></a>}
            </div>}
          </div>
        </article>)}
      </div>
    </section>
  </>;
}
