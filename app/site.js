import Link from "next/link";
import { getContent } from "./cms/store";
import { circleWorlds, worlds } from "./content";
import { HeroSlideshow } from "./hero-slideshow";
import { Arrow, Header, InterestButton, InterestProvider } from "./interactions";

export function Join({ intent = "circle", children, secondary = false, arrow = false }) {
  return (
    <InterestButton intent={intent} className={`button ${secondary ? "button-glass" : "button-primary"}`}>
      {children}{arrow && <Arrow />}
    </InterestButton>
  );
}

export function Hero({
  variant, current = { home: "/", about: "/about-us", faq: "/faq", "vip-stay": "/vip-stay", "vip-lifestyle": "/vip-lifestyle" }[variant],
  label = variant === "faq" ? "FAQ" : undefined, heading, description, children, image, photos,
}) {
  const firstPhoto = photos?.[0] ?? image;
  return (
    <section className={`hero hero-${variant}`} id="home" aria-labelledby="hero-title">
      <div className="hero-art">
        {photos?.length > 1 ? <HeroSlideshow key={JSON.stringify(photos)} photos={photos} /> : (
          firstPhoto && <img src={firstPhoto} alt="" fetchPriority="high" />
        )}
      </div>
      <Header current={current} />
      <div className="hero-copy">
        {label && <p className="eyebrow">{label}</p>}
        <h1 id="hero-title">{heading}</h1>
        <p className="hero-description">{description}</p>
        {children && <div className="hero-actions">{children}</div>}
      </div>
    </section>
  );
}

export function Heading({ id, label, children, description }) {
  return (
    <div className="section-heading">
      <p className="eyebrow">{label}</p>
      <h2 id={id}>{children}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

export function ProgramAbout({ id, content, requirements }) {
  return (
    <section className="section program-about wide" aria-labelledby={id}>
      <Heading id={id} label={content.aboutLabel} description={content.aboutDescription}>
        {content.aboutTitle} <em>{content.aboutAccent}</em>
      </Heading>
      <div className="program-requirements">
        <h3>What you’ll need to apply</h3>
        <ul>
          {requirements.map(([title], index) => (
            <li key={title}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d="m5 10 3.3 3.3L15 6.7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div><h4>{content[`requirement${index}Title`]}</h4><p>{content[`requirement${index}Copy`]}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const worldIcons = {
  community: <>
    <path d="M11 7a10.25 10.25 0 0 1 14 5M26 17a10.25 10.25 0 0 1-11 9M10 24A10.25 10.25 0 0 1 6 12" />
    <path d="M10 15c2.4-2.9 5-2.8 7.2.6s4.6 3.5 7.2.6" />
    <circle cx="8" cy="8.5" r="1.65" fill="currentColor" stroke="none" />
    <circle cx="26" cy="14.5" r="1.65" fill="currentColor" stroke="none" />
    <circle cx="12.5" cy="25.5" r="1.65" fill="currentColor" stroke="none" />
  </>,
  stay: <>
    <path d="M6 20V15C6 9.3 10.6 5.5 16 4c5.4 1.5 10 5.3 10 11v5M12 20v-5a4 4 0 0 1 8 0v5" />
    <path d="M4 23h24M10 27h12" />
    <circle cx="16" cy="16.5" r="1.2" fill="currentColor" stroke="none" />
  </>,
  lifestyle: <>
    <path d="M16 25c-5.3-3.1-8.8-7.8-8.8-14 4.2.7 7.1 3 8.8 6.1 1.7-3.1 4.6-5.4 8.8-6.1 0 6.2-3.5 10.9-8.8 14Z" />
    <path d="M16 25C10 25 6 22.6 4.5 18.1M16 25c6 0 10-2.4 11.5-6.9" />
    <circle cx="16" cy="7" r="2" fill="currentColor" stroke="none" />
  </>,
  pass: <>
    <path d="M6 7h20v5a4 4 0 1 0 0 8v5H6v-5a4 4 0 1 0 0-8V7Z" />
    <path d="M14 22c1.8-2.3 2.8-5.8 2.8-9M12.3 19.1a4.7 4.7 0 1 1 8.3-2.9" />
    <circle cx="17" cy="12" r="1.2" fill="currentColor" stroke="none" />
  </>,
  score: <>
    <path d="M25.5 17A10 10 0 1 1 22 8.5M11 21v-3m5 3v-6m5 6v-9" />
    <path d="M9 24.5c4-1 8.8-3.5 14.2-8.4 3.2-2.9 4.5-5 3.3-6.2" />
    <circle cx="26.6" cy="9.3" r="1.7" fill="currentColor" stroke="none" />
  </>,
};

export function Ecosystem() {
  return (
    <div className="ecosystem">
      <div className="orbit" aria-hidden="true"><i /><i /><i /><i /><i /></div>
      <div className="ecosystem-center" aria-hidden="true"><span className="brand-mark" /></div>
      {worlds.map(({ name, icon, text, soon, href }) => (
        <Link key={name} href={href} className={`world-card world-${icon}`}
          aria-label={`Explore VIP ${name}${soon ? " (Coming soon)" : ""}`}>
          <div className="world-top">
            <span className="world-icon">
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.85"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {worldIcons[icon]}
              </svg>
            </span>
            {soon && <span className="soon">Coming soon</span>}
            <span className="world-open" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 10h11m-4-4 4 4-4 4" />
              </svg>
            </span>
          </div>
          <h3>VIP <em>{name}</em></h3>
          <p>{text}</p>
        </Link>
      ))}
    </div>
  );
}

export async function PublicPage({ children }) {
  const footer = await getContent("footer");
  return (
    <InterestProvider>
      <a className="skip-link" href="#main">Skip to content</a>
      <main id="main">{children}</main>
      <Footer content={footer} />
    </InterestProvider>
  );
}

function Footer({ content }) {
  const emailLink = `mailto:${encodeURIComponent(content.email).replace("%40", "@")}`;
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-about">
          <Link href="/" aria-label="VIPCIRCLE home"><span className="brand-mark" aria-hidden="true" /></Link>
          <p>{content.description}</p>
        </div>
        <div className="footer-navigation">
          <nav aria-labelledby="footer-partner-heading">
            <h2 id="footer-partner-heading">Become a Partner</h2>
            <ul>
              <li><Link href="/#how-it-works">How It Works</Link></li>
              <li><InterestButton intent="partner">For Properties</InterestButton></li>
              <li><InterestButton intent="vendor">For Vendor</InterestButton></li>
              <li><InterestButton intent="creator">For Influencer</InterestButton></li>
            </ul>
          </nav>
          <nav aria-labelledby="footer-information-heading">
            <h2 id="footer-information-heading">Information</h2>
            <ul>
              <li><Link href="/about-us">About Us</Link></li>
              <li><Link href="/faq">FAQ</Link></li>
            </ul>
          </nav>
        </div>
        <nav aria-label="Ecosystem">
          <h2>Ecosystem</h2>
          <ul>
            {circleWorlds.map(({ name, href, soon }) => (
              <li key={name}><Link href={href}>VIP {name}{soon && <span className="soon">Coming soon</span>}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Contact</h2>
          <ul>
            <li><a href={emailLink}>{content.email}</a></li>
            <li>{content.location}</li>
            <li>{content.hours}</li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 VIPCIRCLE. All rights reserved.</p>
        <ul aria-label="Request policy documents">
          {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((label) => (
            <li key={label}><a href={`${emailLink}?subject=${encodeURIComponent(label + " request")}`} aria-label={`Request the ${label} by email`}>{label}</a></li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
