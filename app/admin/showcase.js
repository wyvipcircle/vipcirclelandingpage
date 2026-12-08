import { readShowcaseCards } from "../cms/showcase";
import { creatorPlatforms } from "../creator-socials";
import { publishCard, removeCard } from "./actions";
import { Icon } from "./dashboard-icons";
import { AdminForm } from "./form";
import { VideoField } from "./video-field";

const feedback = {
  added: "Card added to the live showcase.",
  updated: "Card updated on the live showcase.",
  deleted: "Card removed from the live showcase.",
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
  const isCommunity = section === "vip-community";
  return (
    <AdminForm action={publishCard.bind(null, section, card?.id ?? null)} label={card ? "Save card" : "Publish card"} busyLabel="Publishing…" editor>
      <input type="hidden" name="revision" value={revision} />
      <label>{isCommunity ? "Creator name" : isStay ? "Property name" : "Category name"}
        <input name="name" defaultValue={card?.name} maxLength={240} required />
      </label>
      <CardImage name="photo" label={isCommunity ? "Creator photo (optional)" : isStay ? "Property photo" : "Category photo"}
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
        <CardImage name="logo" label="Property logo (optional)" source={card?.logo} original={original?.logo} removeLabel="Remove current logo" />
      ) : (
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
  return (
    <section className="cms-card cms-showcase" id="showcase-cards" aria-labelledby="showcase-editor-title">
      <div className="cms-card-header">
        <h2 id="showcase-editor-title">Showcase cards</h2>
        <p>Add cards or select an existing card to edit or delete it. Card changes publish separately from the content editor.</p>
      </div>
      {Object.hasOwn(feedback, notice) && <p role="status" className="cms-success">{feedback[notice]}</p>}
      <details className="cms-fields cms-showcase-add" key={revision}>
        <summary><span><Icon name="plus" /> Add card</span><Icon name="chevron" /></summary>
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
              <summary><Icon name="trash" /> Delete card</summary>
              <AdminForm action={removeCard.bind(null, section, card.id)} label="Delete from showcase" busyLabel="Deleting…" danger>
                <input type="hidden" name="revision" value={revision} />
                <label className="cms-check"><input name="confirm" type="checkbox" required /> Confirm removal from the live showcase</label>
              </AdminForm>
            </details>
          </div>
        </details>
      ))}
      {!cards.length && <p className="cms-empty-note">No cards are published yet.</p>}
    </section>
  );
}
