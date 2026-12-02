import Link from "next/link";
import { requireSession } from "../cms/auth";
import { cmsSections } from "../cms/fields";
import { readSection } from "../cms/store";
import { publish, signOut } from "./actions";
import { AdminForm } from "./form";

function ContentField({ name, field, value }) {
  if (field.kind === "image") {
    return (
      <div className="cms-image-field">
        {value && <img src={value} alt="" width="128" height="72" />}
        <div>
          <label>{field.label}<input type="file" name={name} accept="image/jpeg,image/png,image/webp,image/avif" /></label>
          {value !== field.value && (
            <label className="cms-check"><input type="checkbox" name={`${name}-restore`} /> Restore original image</label>
          )}
        </div>
      </div>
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
  const current = Object.hasOwn(cmsSections, query.section) ? query.section : "home";
  const { title, path, groups } = cmsSections[current];
  const { values, revision } = await readSection(current);

  return (
    <>
      <header className="cms-header">
        <div><p className="cms-kicker">VIPCIRCLE</p><h1>Website content</h1><p>{user.email}</p></div>
        <div className="cms-top-actions">
          {user.role === "admin" && <Link href="/admin/staff">Staff accounts</Link>}
          <form action={signOut}><button type="submit">Sign out</button></form>
        </div>
      </header>
      <div className="cms-workspace">
        <nav className="cms-nav" aria-label="Content sections">
          {Object.entries(cmsSections).map(([key, section]) => (
            <Link key={key} href={`/admin?section=${key}`} aria-current={key === current ? "page" : undefined}>{section.title}</Link>
          ))}
        </nav>
        <section className="cms-card cms-editor" aria-labelledby="editor-title">
          <div className="cms-editor-heading"><h2 id="editor-title">{title}</h2><Link href={path}>View website</Link></div>
          {query.saved === "1" && <p role="status" className="cms-success">Published. The website now uses the updated content.</p>}
          <p className="cms-note">Changes go live when you publish. Images may be up to 4 MB each and 8 MB per save.</p>
          <AdminForm key={`${current}:${revision}`} action={publish.bind(null, current)} label="Publish changes" busyLabel="Publishing…" editor>
            <input type="hidden" name="revision" value={revision} />
            {groups.map(({ title: group, fields }, index) => (
              <details className="cms-fields" key={group} open={index === 0}>
                <summary>{group}</summary>
                <div>{Object.entries(fields).map(([name, field]) => (
                  <ContentField key={name} name={name} field={field} value={values[name]} />
                ))}</div>
              </details>
            ))}
          </AdminForm>
        </section>
      </div>
    </>
  );
}
