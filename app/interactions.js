"use client";

import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { interestOptions, navigation } from "./content";

const InterestContext = createContext(null);

export function Arrow() {
  return <span className="button-arrow" aria-hidden="true"><span /></span>;
}

export function InterestButton({ intent, className, children }) {
  const openInterest = useContext(InterestContext);

  return (
    <button type="button" className={className} onClick={() => openInterest(intent)}>
      {children}
    </button>
  );
}

export function InterestProvider({ children }) {
  const dialog = useRef(null);
  const [intent, setIntent] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const option = interestOptions[intent];

  useEffect(() => {
    if (intent && !dialog.current.open) {
      dialog.current.showModal();
      dialog.current.querySelector("input")?.focus();
    }
  }, [intent]);

  function openInterest(nextIntent) {
    setSaved(false);
    setError("");
    setIntent(nextIntent);
  }

  function saveInterest(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const email = fields.email.trim();

    try {
      window.localStorage.setItem(
        `vipcircle-interest:${intent}:${email.toLowerCase()}`,
        JSON.stringify({ ...fields, email }),
      );
      setSaved(true);
    } catch {
      setError("Your browser couldn’t save these details. Check that site storage is enabled and try again.");
    }
  }

  return (
    <InterestContext.Provider value={openInterest}>
      {children}
      <dialog
        className="interest-dialog"
        ref={dialog}
        aria-labelledby="interest-title"
        onClose={() => setIntent(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        {option && (
          <div className="dialog-body">
            <button
              className="icon-button dialog-close"
              type="button"
              aria-label="Close dialog"
              onClick={() => dialog.current.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
            <h2 id="interest-title">{option.title}</h2>
            {saved ? (
              <>
                <p role="status">Your details are saved on this device.</p>
                <button className="button button-primary" type="button" autoFocus onClick={() => dialog.current.close()}>
                  Done
                </button>
              </>
            ) : (
              <>
                <p>{option.description}</p>
                <form onSubmit={saveInterest}>
                  {intent === "partner" && (
                    <label>
                      Property name
                      <input name="property" autoComplete="organization" required />
                    </label>
                  )}
                  <label>
                    Name
                    <input name="name" autoComplete="name" required />
                  </label>
                  <label>
                    Email address
                    <input name="email" type="email" autoComplete="email" required />
                  </label>
                  <p className="form-note">This preview saves your details on this device.</p>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  <button className="button button-primary" type="submit">Save my interest <Arrow /></button>
                </form>
              </>
            )}
          </div>
        )}
      </dialog>
    </InterestContext.Provider>
  );
}

export function Header({ current }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  return (
    <header className="header" onKeyDown={(event) => {
      if (menuOpen && event.key === "Escape") {
        setMenuOpen(false);
        menuButton.current.focus();
      }
    }}>
      <Link className="brand" href="/" aria-label="VIPCIRCLE home">
        <span className="brand-mark" aria-hidden="true" />
      </Link>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen} aria-controls="primary-navigation" ref={menuButton}
        onClick={() => setMenuOpen(!menuOpen)}>
        <span aria-hidden="true" />
      </button>
      <nav className={`primary-nav${menuOpen ? " is-open" : ""}`} id="primary-navigation" aria-label="Main navigation">
        <ul>
          {navigation.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} aria-current={current === href ? "page" : undefined} onClick={() => setMenuOpen(false)}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mobile-partner">
          <InterestButton intent="circle" className="button button-primary">Become a Circle <Arrow /></InterestButton>
        </div>
      </nav>
      <InterestButton intent="circle" className="button button-primary header-partner">Become a Circle <Arrow /></InterestButton>
    </header>
  );
}

const GALLERY_INTERVAL = 4500;

function moveGallery(gallery, direction, behavior) {
  const card = gallery.firstElementChild;
  const gap = parseFloat(getComputedStyle(gallery).columnGap);
  const step = card.getBoundingClientRect().width + gap;
  gallery.scrollBy({ left: direction * step, behavior });
}

export function Gallery({ className, label, children }) {
  const viewport = useRef(null);
  const drag = useRef(null);
  const touchPauseUntil = useRef(0);
  const galleryId = useId();
  const [playing, setPlaying] = useState(false);

  useLayoutEffect(() => {
    const gallery = viewport.current;
    const mobile = window.matchMedia("(max-width: 760px)");

    function setInitialPosition() {
      gallery.scrollLeft = mobile.matches ? 0 : (gallery.scrollWidth - gallery.clientWidth) / 2;
    }

    setInitialPosition();
    mobile.addEventListener("change", setInitialPosition);
    return () => mobile.removeEventListener("change", setInitialPosition);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPlaying(!preference.matches);

    syncPreference();
    preference.addEventListener("change", syncPreference);
    return () => preference.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (!playing) return;

    const gallery = viewport.current;
    const hover = window.matchMedia("(hover: hover)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let interval;
    let direction = 1;

    function advance() {
      const end = gallery.scrollWidth - gallery.clientWidth;
      if (
        end <= 2 ||
        document.hidden ||
        drag.current ||
        performance.now() < touchPauseUntil.current ||
        gallery.matches(":focus-within") ||
        (hover.matches && gallery.matches(":hover"))
      ) return;

      if (gallery.scrollLeft >= end - 2) direction = -1;
      if (gallery.scrollLeft <= 2) direction = 1;
      moveGallery(gallery, direction, motion.matches ? "instant" : "smooth");
    }

    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(interval);
      if (entry.intersectionRatio >= .2) interval = window.setInterval(advance, GALLERY_INTERVAL);
    }, { threshold: .2 });
    observer.observe(gallery);

    return () => {
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, [playing]);

  function stopDrag(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.classList.remove("is-dragging");
  }

  function finishTouch() {
    touchPauseUntil.current = performance.now() + GALLERY_INTERVAL;
  }

  return (
    <>
      <div
        className={`gallery ${className}`}
        id={galleryId}
        role="region"
        aria-label={label}
        tabIndex={0}
        ref={viewport}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
          moveGallery(event.currentTarget, event.key === "ArrowLeft" ? -1 : 1, behavior);
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          const gallery = event.currentTarget;
          drag.current = { id: event.pointerId, x: event.clientX, left: gallery.scrollLeft };
          gallery.setPointerCapture(event.pointerId);
          gallery.classList.add("is-dragging");
        }}
        onPointerMove={(event) => {
          if (drag.current?.id !== event.pointerId) return;
          event.currentTarget.scrollLeft = drag.current.left + drag.current.x - event.clientX;
        }}
        onLostPointerCapture={stopDrag}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onTouchStart={() => { touchPauseUntil.current = Infinity; }}
        onTouchEnd={finishTouch}
        onTouchCancel={finishTouch}
      >
        {children}
      </div>
      <div className="gallery-controls">
        <button type="button" aria-controls={galleryId} onClick={() => setPlaying((current) => !current)}>
          {playing ? "Pause slideshow" : "Play slideshow"}
        </button>
      </div>
    </>
  );
}

export function SocialMarks() {
  return (
    <span className="social-marks" aria-hidden="true">
      <svg viewBox="0 0 20 14" focusable="false">
        <rect width="20" height="14" rx="4" fill="currentColor" />
        <path d="m8 4 5 3-5 3Z" fill="white" />
      </svg>
      <svg viewBox="0 0 16 16" focusable="false">
        <rect width="16" height="16" rx="4" fill="currentColor" />
        <circle cx="8" cy="8" r="3" fill="none" stroke="white" strokeWidth="1.1" />
        <circle cx="12.1" cy="4" r=".85" fill="white" />
      </svg>
      <svg viewBox="0 0 15 17" focusable="false">
        <path d="M12 3.2a4 4 0 0 1-1.1-2.7H8v10.9a2.1 2.1 0 1 1-2.2-2.1l.7.1v-3l-.7-.1a5 5 0 1 0 5.1 5V5.8a7 7 0 0 0 3.6 1.1V4a4 4 0 0 1-2.5-.8Z" fill="currentColor" />
      </svg>
    </span>
  );
}

export function FAQ({ items }) {
  const [open, setOpen] = useState(0);
  const instance = useId();

  return (
    <div className="faq-list">
      {items.map(({ question, answer }, index) => {
        const selected = open === index;
        const answerId = `${instance}-answer-${index + 1}`;

        return (
          <article className={`faq-item${selected ? " is-open" : ""}`} key={question}>
            <h3>
              <button
                type="button"
                aria-expanded={selected}
                aria-controls={answerId}
                onClick={() => setOpen(selected ? -1 : index)}
              >
                {question}
                <span className="faq-chevron" aria-hidden="true" />
              </button>
            </h3>
            <div className="faq-answer" id={answerId} inert={!selected}>
              <div>
                <div className="faq-copy">
                  {answer.map(({ text, emphasis }) => (
                    <p key={text}>{emphasis ? <strong>{text}</strong> : text}</p>
                  ))}
                </div>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
