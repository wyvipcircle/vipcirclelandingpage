import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin Dashboard", robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return <main className="cms-shell">{children}</main>;
}
