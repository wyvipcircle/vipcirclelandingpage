import Link from "next/link";
import { cmsSections } from "../cms/fields";
import { signOut } from "./actions";

import { Icon } from "./dashboard-icons";

export { Icon } from "./dashboard-icons";

export function CmsBrand() {
  return (
    <Link className="cms-brand" href="/admin" aria-label="VIPCIRCLE Dashboard">
      <img src="/media/vipcircle-brand.svg" alt="VIPCIRCLE" width="61" height="63" />
    </Link>
  );
}

export function Dashboard({ user, current, children }) {
  const owner = user.role === "admin";
  const accounts = current === "staff";
  const label = accounts ? "Admin accounts" : cmsSections[current].title;

  return (
    <div className="cms-dashboard">
      <aside className="cms-sidebar">
        <CmsBrand />
        <nav className="cms-nav" aria-label="Dashboard">
          <p>Website content</p>
          {Object.entries(cmsSections).map(([key, section]) => (
            <Link key={key} href={key === "home" ? "/admin" : `/admin?section=${key}`} aria-current={key === current ? "page" : undefined}>
              <Icon name={key === "community-gallery" ? "image" : key === "stay-destinations" ? "vip-stay" : key} />{section.title}
            </Link>
          ))}
          <div className="cms-nav-admin">
            <p>Administration</p>
            <Link href="/admin/staff" aria-current={accounts ? "page" : undefined}>
              <Icon name="shield" />Admin accounts
            </Link>
          </div>
        </nav>
      </aside>
      <div className="cms-dashboard-body">
        <header className="cms-topbar">
          <div className="cms-breadcrumb">
            <span>{accounts ? "Administration" : "Website content"}</span>
            <Icon name="chevron" />
            <strong>{label}</strong>
          </div>
          <div className="cms-profile">
            <span className="cms-avatar" aria-hidden="true">{user.email[0].toUpperCase()}</span>
            <div className="cms-profile-name"><strong>{owner ? "Super Admin" : "Admin"}</strong><small title={user.email}>{user.email}</small></div>
            <form action={signOut}>
              <button type="submit" className="cms-icon-button" aria-label="Sign out" title="Sign out"><Icon name="logout" /></button>
            </form>
          </div>
        </header>
        <div className="cms-main">{children}</div>
      </div>
    </div>
  );
}
