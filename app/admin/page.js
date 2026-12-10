import Link from "next/link";
import { requireSession } from "../cms/auth";
import { cmsSections } from "../cms/fields";
import { readSection } from "../cms/store";
import { gatheringGuestContacts } from "../vip-community/gathering-guests";
import { communityGatherings } from "../vip-community/gatherings";
import { countryName } from "../vip-stay/listings";
import { publish } from "./actions";
import { Dashboard, Icon } from "./dashboard";
import { AdminForm } from "./form";
import { HeroImageRemoval } from "./hero-image-removal";
import { ShowcaseEditor } from "./showcase";
import { VideoField } from "./video-field";

function ContentField({ name, field, value }) {
  if (field.kind === "image") {
    return (
      <div className="cms-image-field">
        {value && <img src={value} alt="" width="128" height="72" />}
        <div>
          <label>
            {field.label}
            <input type="file" name={name} accept="image/jpeg,image/png,image/webp,image/avif" />
            {field.hero && <small>Use a landscape photo, ideally 3840 × 2160 px.</small>}
            {field.removable && name === "heroImage" && <small>Photos rotate every 3 seconds. If all three slots are empty, the default photo is shown.</small>}
            {/^brand\d+Image$/.test(name) && <small>For wordmarks, use a transparent PNG or WebP around 600 × 200 px with a little space around the artwork.</small>}
          </label>
          {value !== field.value && (
            <label className="cms-check cms-restore-image"><input type="checkbox" name={`${name}-restore`} /> Restore original image</label>
          )}
          {field.removable && value && <HeroImageRemoval name={name} />}
        </div>
      </div>
    );
  }

  if (field.kind === "video") {
    return <VideoField name={name} label={field.label} source={value} />;
  }

  if (field.kind === "boolean") {
    return <label className="cms-check"><input name={name} type="checkbox" defaultChecked={value} /> {field.label}</label>;
  }

  return (
    <label>
      {field.label}
      {field.kind === "long" ? (
        <textarea name={name} defaultValue={value} rows={3} maxLength={4000} required={!field.optional} />
      ) : (
        <input name={name} type={field.kind === "email" || field.kind === "url" ? field.kind : "text"} defaultValue={value}
          maxLength={field.kind === "url" ? 500 : 240} required={!field.optional} />
      )}
    </label>
  );
}

async function GatheringGuestContacts({ values }) {
  const guests = await gatheringGuestContacts();
  return <section className="cms-card cms-editor" aria-labelledby="guest-contacts-title">
    <div className="cms-card-header">
      <h2 id="guest-contacts-title">Event registrations</h2>
      <p>Contact details are visible here to the event team.</p>
    </div>
    {communityGatherings(values).map(({ id, name }) => {
      const roster = guests.filter((guest) => guest.event === id);
      return <details className="cms-fields" key={id}>
        <summary>{name} · {roster.length} <Icon name="chevron" /></summary>
        <div className="cms-guest-roster">
          {roster.length ? <ul>{roster.map((guest) => <li key={guest.id}>
            <strong>{guest.name}</strong><span>{countryName(guest.country)}</span>
            <span>{guest.email}</span><span>{guest.phone}</span>
            {guest.contact && <span>{guest.contact}</span>}
          </li>)}</ul> : <p>No registrations yet.</p>}
        </div>
      </details>;
    })}
  </section>;
}

export default async function AdminPage({ searchParams }) {
  const user = await requireSession();
  const query = await searchParams;
  const current = typeof query.section === "string" && Object.hasOwn(cmsSections, query.section) ? query.section : "home";
  const { title, path, groups } = cmsSections[current];
  const { values, revision, cards } = await readSection(current);
  const preview = Object.entries(groups[0]?.fields ?? {}).find(([name, field]) => field.kind === "image" && values[name]);

  return (
    <Dashboard user={user} current={current}>
      <header className="cms-page-heading">
        <div>
          <h1>{title}</h1>
          <p>Manage the content your visitors see on the website.</p>
        </div>
        <Link className="cms-button" href={path} target="_blank" rel="noopener">
          <Icon name="external" /> View live website
        </Link>
      </header>
      {query.saved === "1" && <p role="status" className="cms-success cms-notice">Published. The website now shows the updated content.</p>}
      {current === "vip-community" && <GatheringGuestContacts values={values} />}
      {cards !== null && <ShowcaseEditor section={current} revision={revision} cards={cards} notice={query.cardSaved} />}
      {groups.length > 0 && <div className="cms-content-grid">
        <section className="cms-card cms-editor" aria-labelledby="editor-title">
          <div className="cms-card-header">
            <h2 id="editor-title">Content editor</h2>
            <p>{current === "community" ? "Open a card below to edit its text, photo, or video." : "Open a section below to edit its text or images."}</p>
          </div>
          <AdminForm key={`${current}:${revision}`} action={publish.bind(null, current)} label="Publish changes" busyLabel="Publishing…" icon="publish" editor>
            <input type="hidden" name="revision" value={revision} />
            {groups.map(({ title: group, fields }, index) => (
              <details className="cms-fields" key={group} open={index === 0}>
                <summary>{group}<Icon name="chevron" /></summary>
                <div>{Object.entries(fields).map(([name, field]) => (
                  <ContentField key={name} name={name} field={field} value={values[name]} />
                ))}</div>
              </details>
            ))}
          </AdminForm>
        </section>
        <aside className="cms-card cms-publish-card" aria-labelledby="publish-title">
          {preview && <img className="cms-page-preview" src={values[preview[0]]} alt="Current published page image" />}
          <div className="cms-card-header">
            <h2 id="publish-title">Publishing</h2>
            <p>Changes appear on the live website as soon as you publish.</p>
          </div>
          <div className="cms-publish-tip">
            <Icon name="image" /><p>Upload JPG, PNG, WebP or AVIF. Up to 4 MB per image and 8 MB per publish.</p>
          </div>
        </aside>
      </div>}
    </Dashboard>
  );
}
