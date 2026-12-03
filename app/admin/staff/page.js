import Link from "next/link";
import { emailAddress, listStaff, requireSession } from "../../cms/auth";
import { removeAdmin, saveAdmin } from "../actions";
import { Dashboard, Icon } from "../dashboard";
import { AdminForm } from "../form";

const staffPath = "/admin/staff";
const messages = new Map([
  ["created", "Admin account added. Share the sign-in details privately."],
  ["updated", "Admin account updated."],
  ["deleted", "Admin account deleted."],
]);

export default async function StaffPage({ searchParams }) {
  const owner = await requireSession("admin");
  const [staff, query] = await Promise.all([listStaff(), searchParams]);
  const selected = staff.find(({ email }) => email === emailAddress(query.edit));
  const creating = query.new === "1";
  const notice = messages.get(query.saved);
  const accounts = [{ email: owner.email, active: true, owner: true }, ...staff];

  return (
    <Dashboard user={owner} current="staff">
      <header className="cms-page-heading">
        <div>
          <h1>Admin accounts</h1>
          <p>Manage who can edit and publish content on VIPCIRCLE.</p>
        </div>
        <Link className="cms-button cms-primary" href={`${staffPath}?new=1#account-editor`}>
          <Icon name="plus" /> Add Admin
        </Link>
      </header>
      {notice && <p role="status" className="cms-success cms-notice">{notice}</p>}
      {query.edit && !selected && <p role="alert" className="cms-error cms-notice">This account is no longer available.</p>}
      <div className="cms-content-grid cms-accounts-grid">
        <section className="cms-card" aria-labelledby="accounts-title">
          <div className="cms-card-header">
            <h2 id="accounts-title">All accounts</h2>
            <p>Only the Super Admin can manage access.</p>
          </div>
          <ul className="cms-account-list">
            {accounts.map(({ email, active, owner: isOwner }) => {
              const current = selected?.email === email && !creating;
              return (
                <li className="cms-account-row" data-current={current || undefined} key={email}>
                  <span className={`cms-avatar${isOwner ? " cms-avatar-owner" : ""}`} aria-hidden="true">
                    {isOwner ? <Icon name="shield" /> : email[0].toUpperCase()}
                  </span>
                  <div className="cms-account-identity">
                    <strong>{email}</strong>
                    <small>{isOwner ? "Super Admin" : "Admin"}</small>
                  </div>
                  <span className={`cms-account-status${active ? " is-active" : ""}`}>{active ? "Active" : "Inactive"}</span>
                  {!isOwner && (
                    <Link className="cms-button cms-button-small" href={`${staffPath}?edit=${encodeURIComponent(email)}#account-editor`} aria-current={current ? "true" : undefined} aria-label={`Edit ${email}`}>
                      Edit <Icon name="chevron" />
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
          {staff.length === 0 && <p className="cms-empty-note">No staff admins yet. Add an Admin when you’re ready to share publishing access.</p>}
        </section>
        <aside className="cms-card cms-account-editor" id="account-editor" aria-labelledby="account-editor-title">
          {creating || selected ? (
            <>
              <div className="cms-card-header">
                <h2 id="account-editor-title">{creating ? "Add Admin" : "Edit Admin"}</h2>
                <p>{creating ? "Give a staff member access to the website editor." : "Update access or set a new password for this account."}</p>
              </div>
              <AdminForm key={creating ? "new" : selected.email} action={saveAdmin.bind(null, creating ? null : selected.email)} label={creating ? "Create account" : "Save changes"}>
                <label>Email<input name="email" type="email" autoComplete="off" maxLength={254} defaultValue={creating ? "" : selected.email} required /></label>
                <label>
                  {creating ? "Password" : "New password"}
                  <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required={creating} />
                  <small>{creating ? "At least 12 characters." : "Use at least 12 characters, or leave blank to keep the current password."}</small>
                </label>
                {!creating && (
                  <label>Status
                    <select name="status" defaultValue={selected.active ? "active" : "inactive"}>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </label>
                )}
              </AdminForm>
              {!creating && <details className="cms-delete">
                <summary><Icon name="trash" /> Delete account</summary>
                <AdminForm action={removeAdmin.bind(null, selected.email)} label="Permanently delete" busyLabel="Deleting…" danger>
                  <p>This removes the account and signs it out on all devices.</p>
                  <label className="cms-check"><input name="confirm" type="checkbox" required /> Confirm permanent deletion</label>
                </AdminForm>
              </details>}
            </>
          ) : (
            <div className="cms-card-header">
              <span className="cms-section-icon"><Icon name="user" /></span>
              <h2 id="account-editor-title">Account access</h2>
              <p>Admins can edit content and publish changes. Select an account to edit its details, reset its password, or revoke access.</p>
            </div>
          )}
        </aside>
      </div>
    </Dashboard>
  );
}
