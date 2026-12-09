import { readShowcaseCards } from "../cms/showcase";
import { stayFields } from "../vip-stay/listings";
import { stayRateSources } from "../vip-stay/pricing";
import { creatorPlatforms } from "../creator-socials";
import { publishCard, removeCard } from "./actions";
import { Icon } from "./dashboard-icons";
import { AdminForm } from "./form";
import { StayTripFields } from "./stay-trip-fields";
import { VideoField } from "./video-field";

const feedback = {
  added: "added to",
  updated: "updated on",
  deleted: "removed from",
};

function CardImage({ name, label, source, original, required, removeLabel }) {
  return (
    <div className="cms-image-field">
      {source && <img src={source} alt="" width="104" height="64" />}
      <div>
        <label>{label}
          <input name={name} type="file" accept="image/jpeg,image/png,image/webp,image/avif" required={required} />
          <small>JPG, PNG, WebP or AVIF, up to 4 MB.{source && " Leave blank to keep the current image."}</small>
        </label>
        {original && original !== source && (
          <label className="cms-check"><input type="checkbox" name={`${name}-restore`} /> Restore original image</label>
        )}
        {removeLabel && source && (
          <label className="cms-check"><input type="checkbox" name={`${name}-remove`} /> {removeLabel}</label>
        )}
      </div>
    </div>
  );
}

function CardForm({ section, revision, card, original }) {
  const isStay = section === "vip-stay";
  const isDestination = section === "stay-destinations";
  const isCommunity = section === "vip-community";
  const isGallery = section === "community-gallery";
  const item = isGallery ? "photo" : "card";
  return (
    <AdminForm action={publishCard.bind(null, section, card?.id ?? null)} label={`${card ? "Save" : "Publish"} ${item}`} busyLabel="Publishing…" editor>
      <input type="hidden" name="revision" value={revision} />
      <label>{isCommunity ? "Creator name" : isStay ? "Property name" : isGallery ? "Photo description" : isDestination ? "Destination name" : "Category name"}
        <input name="name" defaultValue={card?.name} maxLength={240} required />
      </label>
      <CardImage name="photo" label={isCommunity ? "Creator photo (optional)" : isStay ? "Property photo" : isGallery ? "Gallery image" : isDestination ? "Destination cover photo" : "Category photo"}
        source={card?.photo} original={original?.photo} required={!card && !isCommunity}
        removeLabel={isCommunity ? "Remove current photo" : undefined} />
      {isCommunity ? (
        <>
          <VideoField name="video" label="Creator video (optional)" source={card?.video} />
          {creatorPlatforms.map(({ key, name, maxLength }) => (
            <label key={key}>{name} username (optional)
              <input name={key} defaultValue={card?.[key] ? `@${card[key]}` : ""} maxLength={maxLength + 1} autoCapitalize="none" spellCheck={false} />
              <small>Enter the username with or without @. Leave empty to hide this account.</small>
            </label>
          ))}
        </>
      ) : isStay ? (
        <>
          {stayFields.map(({ key, label, max, number }) => (
            <label key={key}>{label}
              <input name={key} defaultValue={card?.[key] ?? ""} maxLength={max}
                inputMode={number ? "numeric" : undefined} pattern={number ? "[1-9][0-9]*" : undefined} />
            </label>
          ))}
          <label>Nightly rate source
            <select name="rateSource" defaultValue={card?.rateSource ?? "manual"}>
              {stayRateSources.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
            <small>
              When PMS is selected, the saved manual rates are the fallback until a partner integration is available.
              Leave rates blank to show “Rate on request”.
            </small>
          </label>
          <StayTripFields card={card} />
          <CardImage name="logo" label="Property logo (optional)" source={card?.logo} original={original?.logo} removeLabel="Remove current logo" />
        </>
      ) : isDestination ? (
        <label>Country code
          <input name="country" defaultValue={card?.country} placeholder="ID" maxLength={2} autoCapitalize="characters" required />
          <small>Use a two-letter country code, such as ID for Indonesia. This connects the card to the country’s listings.</small>
        </label>
      ) : !isGallery && (
        <label>Vendor names
          <textarea name="vendors" defaultValue={card?.vendors} rows={4} maxLength={4000} required />
          <small>Enter one vendor name per line.</small>
        </label>
      )}
    </AdminForm>
  );
}

export function ShowcaseEditor({ section, revision, cards, notice }) {
  const originalCards = readShowcaseCards(section);
  const isGallery = section === "community-gallery";
  const item = isGallery ? "photo" : "card";
  const destinations = section === "stay-destinations";
  const destination = isGallery ? "gallery" : destinations ? "homepage" : "showcase";
  return (
    <section className="cms-card cms-showcase" id="showcase-cards" aria-labelledby="showcase-editor-title">
      <div className="cms-card-header">
        <h2 id="showcase-editor-title">{isGallery ? "Gallery photos" : destinations ? "Destination cards" : "Showcase cards"}</h2>
        <p>Add {item}s or select an existing {item} to edit or delete it. Changes publish separately from the content editor.</p>
      </div>
      {Object.hasOwn(feedback, notice) && <p role="status" className="cms-success">{isGallery ? "Photo" : "Card"} {feedback[notice]} the live {destination}.</p>}
      <details className="cms-fields cms-showcase-add" key={revision}>
        <summary><span><Icon name="plus" /> Add {item}</span><Icon name="chevron" /></summary>
        <div><CardForm section={section} revision={revision} /></div>
      </details>
      {cards.map((card) => (
        <details className="cms-fields" key={`${card.id}:${revision}`}>
          <summary>
            <span>{card.photo && <img className="cms-card-thumb" width="44" height="34" src={card.photo} alt="" />}{card.name}</span>
            <Icon name="chevron" />
          </summary>
          <div>
            <CardForm section={section} revision={revision} card={card} original={originalCards.find((entry) => entry.id === card.id)} />
            <details className="cms-delete">
              <summary><Icon name="trash" /> Delete {item}</summary>
              <AdminForm action={removeCard.bind(null, section, card.id)} label={`Delete from ${destination}`} busyLabel="Deleting…" danger>
                <input type="hidden" name="revision" value={revision} />
                <label className="cms-check"><input name="confirm" type="checkbox" required /> Confirm removal from the live {destination}</label>
              </AdminForm>
            </details>
          </div>
        </details>
      ))}
      {!cards.length && <p className="cms-empty-note">No {item}s are published yet.</p>}
    </section>
  );
}
