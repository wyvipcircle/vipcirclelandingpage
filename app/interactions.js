"use client";

import { Children, cloneElement, createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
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
                      <Link href={item.href} aria-current={item.href === current ? "page" : undefined} onClick={closeNavigation}>
                        VIP {item.name}{item.soon && <small>Coming soon</small>}
                      </Link>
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
const GALLERY_SCROLL_SPEED = 40;

function moveGallery(gallery, direction, behavior) {
  const card = gallery.firstElementChild;
  const gap = parseFloat(getComputedStyle(gallery).columnGap);
  const step = card.getBoundingClientRect().width + gap;
  gallery.scrollBy({ left: direction * step, behavior });
}

export function Gallery({ className, label, mobileOnly = false, continuous = false, children }) {
  const viewport = useRef(null);
  const drag = useRef(null);
  const pauseUntil = useRef(0);
  const [copyCount, setCopyCount] = useState(0);
  const cards = Children.toArray(children);
  const cardCount = cards.length;

  useLayoutEffect(() => {
    const gallery = viewport.current;
    const mobile = window.matchMedia("(max-width: 760px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    function measure() {
      const first = gallery.firstElementChild?.getBoundingClientRect();
      const last = gallery.children[cardCount - 1]?.getBoundingClientRect();
      const styles = getComputedStyle(gallery);
      const gap = parseFloat(styles.columnGap) || 0;
      const width = gallery.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
      const scrollable = first && last && (!mobileOnly || mobile.matches) && last.right - first.left > width + 1;
      gallery.tabIndex = scrollable ? 0 : -1;
      setCopyCount(scrollable && !motion.matches ? Math.min(cardCount, Math.ceil((width + gap) / (first.width + gap))) : 0);
    }

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(gallery);
    mobile.addEventListener("change", measure);
    motion.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      mobile.removeEventListener("change", measure);
      motion.removeEventListener("change", measure);
    };
  }, [cardCount, mobileOnly]);

  useEffect(() => {
    if (!copyCount) return;
    const gallery = viewport.current;
    if (continuous) {
      let previousTime;
      let remainder = 0;
      let frame;

      function advance(time) {
        const elapsed = Math.min(time - (previousTime ?? time), 50);
        previousTime = time;
        if (!document.hidden && !drag.current && time >= pauseUntil.current &&
          !gallery.matches(":focus-visible, :has(:focus-visible)")) {
          // Keep subpixel progress when the browser rounds scrollLeft.
          remainder += elapsed * GALLERY_SCROLL_SPEED / 1000;
          const step = Math.floor(remainder);
          if (step) gallery.scrollBy({ left: step, behavior: "instant" });
          remainder -= step;
        }
        frame = window.requestAnimationFrame(advance);
      }

      frame = window.requestAnimationFrame(advance);
      return () => window.cancelAnimationFrame(frame);
    }

    const interval = window.setInterval(() => {
      if (document.hidden || drag.current || performance.now() < pauseUntil.current ||
        gallery.matches(":focus-within")) return;
      moveGallery(gallery, 1, "smooth");
    }, GALLERY_INTERVAL);

    return () => window.clearInterval(interval);
  }, [continuous, copyCount]);

  function pauseAfterInteraction() {
    pauseUntil.current = performance.now() + GALLERY_INTERVAL;
  }

  function stopDrag(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    event.currentTarget.classList.remove("is-dragging");
    pauseAfterInteraction();
  }

  return (
    <div
      className={`gallery ${className}`}
      role="region"
      aria-label={label}
      data-gallery-continuous={continuous && copyCount > 0 ? "" : undefined}
      tabIndex={-1}
      ref={viewport}
      onScroll={(event) => {
        const gallery = event.currentTarget;
        const nextCopy = gallery.children[cardCount];
        if (!nextCopy || drag.current || nextCopy.offsetWidth === 0) return;
        const loopStart = nextCopy.getBoundingClientRect().left - gallery.firstElementChild.getBoundingClientRect().left;
        // Both positions show the same cards, so the reset is invisible.
        if (gallery.scrollLeft >= loopStart - 1) {
          gallery.scrollTo({ left: Math.max(0, gallery.scrollLeft - loopStart), behavior: "instant" });
        }
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (event.currentTarget.scrollWidth <= event.currentTarget.clientWidth) return;
        event.preventDefault();
        const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
        pauseAfterInteraction();
        moveGallery(event.currentTarget, event.key === "ArrowLeft" ? -1 : 1, behavior);
      }}
      onPointerDown={(event) => {
        if (event.pointerType !== "mouse" || event.button !== 0 || event.target.closest("a, button")) return;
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
      onTouchStart={() => { pauseUntil.current = Infinity; }}
      onTouchEnd={pauseAfterInteraction}
      onTouchCancel={pauseAfterInteraction}
      onWheel={continuous ? (event) => {
        if (event.deltaX || event.shiftKey) pauseAfterInteraction();
      } : undefined}
    >
      {cards}
      {cards.slice(0, copyCount).map((card) => cloneElement(card, {
        key: `copy-${card.key}`, inert: true, "aria-hidden": true, "data-gallery-copy": "",
      }))}
    </div>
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
