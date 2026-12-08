import Link from "next/link";
import { getContent } from "./cms/store";
import { circleWorlds, worlds } from "./content";
import { HeroVideo } from "./hero-video";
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
  label = variant === "faq" ? "FAQ" : undefined, heading, description, children, image, video, player,
}) {
  return (
    <section className={`hero hero-${variant}${player ? " hero-with-player" : ""}`} id="home" aria-labelledby="hero-title">
      {!player && (
        <div className="hero-art">
          {image && <img src={image} alt="" fetchPriority="high" />}
          {video && <HeroVideo key={video} src={video} poster={image || undefined} />}
        </div>
      )}
      <Header current={current} />
      {player}
      <div className="hero-copy">
        {label && <p className="eyebrow">{label}</p>}
        <h1 id="hero-title">{heading}</h1>
        <p className="hero-description">{description}</p>
        {children && <div className="hero-actions">{children}</div>}
      </div>
      {variant === "home" && <a className="scroll-cue" href="#ecosystem" aria-label="Explore the VIPCIRCLE ecosystem" />}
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

const icons = {
  community: "M8 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm8 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM4 17c1-2 2-3 4-3s3 1 4 3c1-2 2-3 4-3s3 1 4 3",
  stay: "m4 11 8-7 8 7M6 10v9h12v-9m-8 9v-5h4v5",
  lifestyle: "M12 3c.9 5 3.1 7.1 8 9-4.9 1.9-7.1 4-8 9-.9-5-3.1-7.1-8-9 4.9-1.9 7.1-4 8-9Z",
  pass: "M4 8h16v3a1 1 0 0 0 0 2v3H4v-3a1 1 0 0 0 0-2Zm8 2v4",
  score: "m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6-5.4-2.9-5.4 2.9 1-6L3.2 9.4l6.1-.9Z",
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
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[icon]} /></svg>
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

const explore = [
  ["How It Works", "/#how-it-works"], ["For Properties", "/#for-properties"], ["Experiences", "/vip-lifestyle"], ["FAQ", "/faq"],
];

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
        <nav aria-label="Explore">
          <h2>Explore</h2>
          <ul>
            {explore.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
            <li><InterestButton intent="partner">Become a Partner</InterestButton></li>
            <li><InterestButton intent="vendor">Join as a Vendor</InterestButton></li>
          </ul>
        </nav>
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
