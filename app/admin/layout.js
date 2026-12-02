import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Staff CMS", robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return <main className="cms-shell"><div className="cms-container">{children}</div></main>;
}
