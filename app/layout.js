import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./globals.css";

export const metadata = {
  title: { default: "VIPCIRCLE | The Future of Travel", template: "%s | VIPCIRCLE" },
  description: "A circle for creators, villa hosts, and local vendors. Discover exceptional stays and experiences in Bali.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
