import Link from "next/link";
import { listStaff, requireSession } from "../../cms/auth";
import { changeStaff, disableStaff } from "../actions";
import { AdminForm } from "../form";

export default async function StaffPage() {
  await requireSession("admin");
  const staff = await listStaff();

  return (
    <>
      <header className="cms-header">
        <div><p className="cms-kicker">VIPCIRCLE</p><h1>Staff accounts</h1></div>
        <Link href="/admin">Back to content</Link>
      </header>
      <div className="cms-staff-grid">
        <section className="cms-card" aria-labelledby="invite-title">
          <h2 id="invite-title">Add staff or reset a password</h2>
          <p className="cms-note">Staff can publish site content. Share the sign-in details privately.</p>
          <AdminForm action={changeStaff} label="Save staff access">
            <label>Staff email<input type="email" name="email" autoComplete="off" maxLength={254} required /></label>
            <label>Password<input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={128} required /></label>
          </AdminForm>
        </section>
        <section className="cms-card" aria-labelledby="current-staff-title">
          <h2 id="current-staff-title">Staff directory</h2>
          {staff.length ? <ul className="cms-staff-list">{staff.map(({ email, active }) => (
            <li key={email}>
              <div><strong>{email}</strong><small>{active ? "Active" : "Inactive"}</small></div>
              {Boolean(active) && <form action={disableStaff}>
                <input type="hidden" name="email" value={email} />
                <button type="submit">Deactivate</button>
              </form>}
            </li>
          ))}</ul> : <p className="cms-note">There are no staff accounts yet.</p>}
        </section>
      </div>
    </>
  );
}
