import Link from "next/link";
import { redirect } from "next/navigation";
import { cmsConfigured, session } from "../../cms/auth";
import { signIn } from "../actions";
import { AdminForm } from "../form";

export default async function LoginPage() {
  const configured = cmsConfigured();
  if (configured && await session()) redirect("/admin");

  return (
    <div className="cms-login cms-card">
      <Link href="/" className="cms-brand"><span className="brand-mark" aria-hidden="true" /> VIPCIRCLE</Link>
      <h1>Staff sign-in</h1>
      {configured ? (
        <AdminForm action={signIn} label="Sign in" busyLabel="Signing in…">
          <label>Email<input type="email" name="email" autoComplete="username" required maxLength={254} /></label>
          <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={128} /></label>
        </AdminForm>
      ) : (
        <p className="cms-note">Ask the site owner to connect the database and configure the administrator account.</p>
      )}
      <Link href="/" className="cms-back">Back to the website</Link>
    </div>
  );
}
