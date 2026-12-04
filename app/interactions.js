"use client";

import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { submitApplication } from "./application-actions";
import { ApplicationFields } from "./application-fields";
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
  const submitting = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const option = interestOptions[intent];

  useEffect(() => {
    if (!intent) return;
    if (!dialog.current.open) dialog.current.showModal();
    dialog.current.querySelector("input, .application-choices button")?.focus();
  }, [intent]);

  function openInterest(nextIntent) {
    setSaved(false);
    setError("");
    setIntent(nextIntent);
  }

  async function saveInterest(event) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setPending(true);
    setError("");
    try {
      const result = await submitApplication(intent, new FormData(event.currentTarget));
      if (result.success) setSaved(true);
      else setError(result.error);
    } catch {
      setError("We couldn’t submit your application. Please try again.");
    } finally {
      submitting.current = false;
      setPending(false);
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
        onCancel={(event) => {
          if (submitting.current) event.preventDefault();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget && !submitting.current) dialog.current.close();
        }}
      >
        {option && (
          <div className="dialog-body">
            <button
              className="icon-button dialog-close"
              type="button"
              aria-label="Close dialog"
              disabled={pending}
              onClick={() => dialog.current.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
            <h2 id="interest-title">{option.title}</h2>
            {saved ? (
              <>
                <p role="status">Application received. The VIPCIRCLE team will review your details.</p>
                <button className="button button-primary" type="button" autoFocus onClick={() => dialog.current.close()}>
                  Done
                </button>
              </>
            ) : (
              <>
                <p>{option.description}</p>
                {intent === "circle" ? (
                  <div className="application-choices">
                    {["stay", "creator", "vendor", "partner"].map((kind) => (
                      <button type="button" className="button button-primary" key={kind} onClick={() => openInterest(kind)}>
                        {interestOptions[kind].title} <Arrow />
                      </button>
                    ))}
                  </div>
                ) : (
                  <form onSubmit={saveInterest} aria-busy={pending}>
                    <ApplicationFields intent={intent} />
                    <p className="form-note">We’ll use your details to review your application and contact you by email.</p>
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button className="button button-primary" type="submit" disabled={pending}>
                      {pending ? "Submitting…" : "Submit application"} <Arrow />
                    </button>
                  </form>
                )}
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
  const [circleOpen, setCircleOpen] = useState(false);
  const header = useRef(null);
  const circleMenu = useRef(null);
  const circleButton = useRef(null);
  const menuButton = useRef(null);
  const circleId = useId();

  function closeNavigation() {
    setCircleOpen(false);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!circleOpen && !menuOpen) return;
    function dismiss(event) {
      if (!header.current.contains(event.target)) closeNavigation();
      else if (!circleMenu.current.contains(event.target)) setCircleOpen(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [circleOpen, menuOpen]);

  return (
    <header ref={header} className="header" onKeyDown={(event) => {
      if (event.key !== "Escape") return;
      if (circleOpen) {
        setCircleOpen(false);
        circleButton.current.focus();
      } else if (menuOpen) {
        closeNavigation();
        menuButton.current.focus();
      }
    }}>
      <Link className="brand" href="/" aria-label="VIPCIRCLE home">
        <span className="brand-mark" aria-hidden="true" />
      </Link>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen} aria-controls="primary-navigation" ref={menuButton}
        onClick={() => menuOpen ? closeNavigation() : setMenuOpen(true)}>
        <span aria-hidden="true" />
      </button>
      <nav className={`primary-nav${menuOpen ? " is-open" : ""}`} id="primary-navigation" aria-label="Main navigation">
        <ul>
          {navigation.map(({ href, label, items }) => (
            items ? (
              <li className="circle-nav" key={label} ref={circleMenu} onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setCircleOpen(false);
              }}>
                <button type="button" className="circle-toggle" ref={circleButton}
                  aria-expanded={circleOpen} aria-controls={circleId}
                  data-current={items.some((item) => item.href === current) || undefined}
                  onClick={() => setCircleOpen(!circleOpen)}>
                  {label}<span className="circle-chevron" aria-hidden="true" />
                </button>
                <ul className="circle-nav-list" id={circleId} hidden={!circleOpen}>
                  {items.map((item) => (
                    <li key={item.icon}>
                      {item.href ? (
                        <Link href={item.href} aria-current={item.href === current ? "page" : undefined} onClick={closeNavigation}>VIP {item.name}</Link>
                      ) : (
                        <span className="circle-coming">VIP {item.name}<small>Coming soon</small></span>
                      )}
                    </li>
                  ))}
                </ul>
              </li>
            ) : (
              <li key={href}>
                <Link href={href} aria-current={current === href ? "page" : undefined} onClick={closeNavigation}>
                  {label}
                </Link>
              </li>
            )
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

export function Gallery({ className, label, mobileOnly = false, controls = false, children }) {
  const viewport = useRef(null);
  const galleryId = useId();
  const [canBrowse, setCanBrowse] = useState(false);
  const drag = useRef(null);
  const touchPauseUntil = useRef(0);

  useLayoutEffect(() => {
    const gallery = viewport.current;
    const mobile = window.matchMedia("(max-width: 760px)");

    function setInitialPosition() {
      gallery.scrollLeft = controls || mobile.matches ? 0 : (gallery.scrollWidth - gallery.clientWidth) / 2;
      if (mobileOnly) gallery.tabIndex = mobile.matches ? 0 : -1;
    }

    setInitialPosition();
    mobile.addEventListener("change", setInitialPosition);
    const observer = controls ? new ResizeObserver(() => {
      setCanBrowse(gallery.scrollWidth - gallery.clientWidth > 2);
    }) : null;
    observer?.observe(gallery);
    return () => {
      mobile.removeEventListener("change", setInitialPosition);
      observer?.disconnect();
    };
  }, [controls, mobileOnly]);

  useEffect(() => {
    const gallery = viewport.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let direction = 1;

    const interval = window.setInterval(() => {
      const end = gallery.scrollWidth - gallery.clientWidth;
      if (
        end <= 2 ||
        motion.matches ||
        document.hidden ||
        drag.current ||
        performance.now() < touchPauseUntil.current ||
        gallery.matches(":focus-within")
      ) return;

      if (gallery.scrollLeft >= end - 2) direction = -1;
      if (gallery.scrollLeft <= 2) direction = 1;
      moveGallery(gallery, direction, "smooth");
    }, GALLERY_INTERVAL);

    return () => window.clearInterval(interval);
  }, []);

  function stopDrag(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.classList.remove("is-dragging");
  }

  function pauseAfterInteraction() {
    touchPauseUntil.current = performance.now() + GALLERY_INTERVAL;
  }

  function browse(direction) {
    const gallery = viewport.current;
    const end = gallery.scrollWidth - gallery.clientWidth;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    pauseAfterInteraction();
    if (direction > 0 && gallery.scrollLeft >= end - 2) gallery.scrollTo({ left: 0, behavior });
    else if (direction < 0 && gallery.scrollLeft <= 2) gallery.scrollTo({ left: end, behavior });
    else moveGallery(gallery, direction, behavior);
  }

  const track = (
    <div
      className={`gallery ${className}`}
      id={controls ? galleryId : undefined}
      role="region"
      aria-label={label}
      tabIndex={mobileOnly ? -1 : 0}
      ref={viewport}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (event.currentTarget.scrollWidth <= event.currentTarget.clientWidth) return;
        event.preventDefault();
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
        moveGallery(event.currentTarget, event.key === "ArrowLeft" ? -1 : 1, behavior);
      }}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        const gallery = event.currentTarget;
        if (gallery.scrollWidth <= gallery.clientWidth) return;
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
      onTouchEnd={pauseAfterInteraction}
      onTouchCancel={pauseAfterInteraction}
    >
      {children}
    </div>
  );

  if (!controls) return track;

  return (
    <>
      <div className="gallery-controls" hidden={!canBrowse}>
        {[-1, 1].map((direction) => (
          <button type="button" key={direction} aria-controls={galleryId}
            aria-label={direction < 0 ? "Previous category" : "Next category"}
            onClick={() => browse(direction)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <path d="M4 12h15m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ))}
      </div>
      {track}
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
