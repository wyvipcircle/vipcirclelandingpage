import Link from "next/link";
import { redirect } from "next/navigation";
import { cmsConfigured, session } from "../../cms/auth";
import { signIn } from "../actions";
import { CmsBrand, Icon } from "../dashboard";
import { AdminForm } from "../form";

export default async function LoginPage() {
  const configured = cmsConfigured();
  if (configured && await session()) redirect("/admin");

  return (
    <div className="cms-login-layout">
      <div className="cms-login cms-card">
        <CmsBrand />
        <h1>Sign in to VIPCIRCLE</h1>
        {configured ? (
          <>
            <p className="cms-note">Use your admin account to manage website content.</p>
            <AdminForm action={signIn} label="Sign in" busyLabel="Signing in…">
              <label>Email<input type="email" name="email" autoComplete="username" required maxLength={254} placeholder="you@example.com" /></label>
              <label>Password<input type="password" name="password" autoComplete="current-password" required maxLength={128} /></label>
            </AdminForm>
          </>
        ) : (
          <p className="cms-note">Ask the site owner to connect the database and configure the Super Admin account.</p>
        )}
        <Link href="/" className="cms-back"><Icon name="arrow" /> Back to the website</Link>
      </div>
    </div>
  );
}
