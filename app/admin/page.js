import Link from "next/link";
import { requireSession } from "../cms/auth";
import { cmsSections } from "../cms/fields";
import { readSection } from "../cms/store";
import { publish } from "./actions";
import { Dashboard, Icon } from "./dashboard";
import { AdminForm } from "./form";
import { HeroImageRemoval } from "./hero-image-removal";
import { ShowcaseEditor } from "./showcase";
import { VideoField } from "./video-field";

function ContentField({ name, field, value, removable }) {
  if (field.kind === "image") {
    return (
      <div className="cms-image-field">
        {value && <img src={value} alt="" width="128" height="72" />}
        <div>
          <label>
            {field.label}
            <input type="file" name={name} accept="image/jpeg,image/png,image/webp,image/avif" />
            {name === "heroImage" && <small>Use a landscape photo, ideally 3840 × 2160 px. Select Publish changes to update the live hero.</small>}
            {/^brand\d+Image$/.test(name) && <small>For wordmarks, use a transparent PNG or WebP around 600 × 200 px with a little space around the artwork.</small>}
          </label>
          {value !== field.value && (
            <label className="cms-check cms-restore-image"><input type="checkbox" name={`${name}-restore`} /> Restore original image</label>
          )}
          {removable && value && <HeroImageRemoval name={name} />}
        </div>
      </div>
    );
  }

  if (field.kind === "video") {
    return <VideoField name={name} label={field.label} source={value} />;
  }

  if (field.kind === "video-url") {
    return (
      <label>
        {field.label}
        <input type="url" name={name} defaultValue={value} maxLength={2048} />
        <small>Paste an HTTPS YouTube, MP4 or WebM link. YouTube fills the hero media area. Direct video files play behind the hero text. Clear the field to remove the video.</small>
      </label>
    );
  }

  if (field.kind === "boolean") {
    return <label className="cms-check"><input name={name} type="checkbox" defaultChecked={value} /> {field.label}</label>;
  }

  return (
    <label>
      {field.label}
      {field.kind === "long" ? (
        <textarea name={name} defaultValue={value} rows={3} maxLength={4000} required />
      ) : (
        <input name={name} type={field.kind === "email" ? "email" : "text"} defaultValue={value} maxLength={240} required />
      )}
    </label>
  );
}

export default async function AdminPage({ searchParams }) {
  const user = await requireSession();
  const query = await searchParams;
  const current = typeof query.section === "string" && Object.hasOwn(cmsSections, query.section) ? query.section : "home";
  const { title, path, groups } = cmsSections[current];
  const { values, revision, cards } = await readSection(current);
  const preview = Object.entries(groups[0].fields).find(([name, field]) => field.kind === "image" && values[name]);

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
      {cards !== null && <ShowcaseEditor section={current} revision={revision} cards={cards} notice={query.cardSaved} />}
      <div className="cms-content-grid">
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
                  <ContentField key={name} name={name} field={field} value={values[name]} removable={current === "home" && name === "heroImage"} />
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
      </div>
    </Dashboard>
  );
}
