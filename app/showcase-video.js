"use client";

import { useEffect, useRef, useState } from "react";

const previewLength = 15;

export function ShowcaseVideo({ src, poster, className, title, fallback }) {
  const player = useRef(null);
  const [failed, setFailed] = useState(false);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const pausedByVisitor = useRef(false);

  useEffect(() => {
    const video = player.current;
    if (!video) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const updatePlayback = () => {
      if (visible && !document.hidden && !motion.matches && !pausedByVisitor.current) {
        video.muted = true;
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= 0.4;
      updatePlayback();
    }, { threshold: 0.4 });
    observer.observe(video);
    motion.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);

    let frame;
    if (typeof video.requestVideoFrameCallback === "function") {
      const limitFrame = (_now, { mediaTime }) => {
        if (mediaTime >= previewLength) video.currentTime = 0;
        frame = video.requestVideoFrameCallback(limitFrame);
      };
      frame = video.requestVideoFrameCallback(limitFrame);
    }

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", updatePlayback);
      document.removeEventListener("visibilitychange", updatePlayback);
      if (frame !== undefined) video.cancelVideoFrameCallback(frame);
      video.pause();
    };
  }, [failed]);

  if (failed) return fallback;

  function togglePlayback() {
    const video = player.current;
    pausedByVisitor.current = !video.paused;
    if (pausedByVisitor.current) video.pause();
    else video.play().catch(() => {});
  }

  return (
    <>
      {!poster && !started && fallback}
      <video
        ref={player}
        className={className}
        style={!poster && !started ? { opacity: 0 } : undefined}
        src={src}
        poster={poster || undefined}
        muted
        playsInline
        loop
        preload="none"
        aria-hidden="true"
        onPlaying={() => { setStarted(true); setPlaying(true); }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(event) => {
          const video = event.currentTarget;
          if (video.currentTime >= previewLength) video.currentTime = 0;
        }}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        className="showcase-video-toggle"
        aria-label={`${playing ? "Pause" : "Play"} video for ${title}`}
        onClick={togglePlayback}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
          {playing ? <path d="M4 3h3v10H4zm5 0h3v10H9z" /> : <path d="m5 3 8 5-8 5z" />}
        </svg>
      </button>
    </>
  );
}
