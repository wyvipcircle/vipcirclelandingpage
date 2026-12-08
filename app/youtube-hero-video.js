"use client";

import { useEffect, useRef } from "react";

let playerApi;

function loadPlayerApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!playerApi) {
    playerApi = new Promise((resolve, reject) => {
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => {
        script.remove();
        reject(new Error("YouTube Player API failed to load"));
      };
      document.head.append(script);
    }).catch((error) => {
      playerApi = undefined;
      throw error;
    });
  }
  return playerApi;
}

export function YouTubeHeroVideo({ id }) {
  const container = useRef(null);

  useEffect(() => {
    const host = container.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const params = new URLSearchParams({ enablejsapi: "1", origin: window.location.origin,
      playsinline: "1", loop: "1", playlist: id });

    const iframe = document.createElement("iframe");
    iframe.title = "VIPCIRCLE on YouTube";
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?${params}`;
    iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.loading = "lazy";
    host.append(iframe);

    let visible = false;
    let autoplayAttempted = false;
    let disposed = false;
    let player;
    let ready = false;

    function maybeAutoplay() {
      if (!ready || autoplayAttempted || !visible || document.hidden || motion.matches) return;
      autoplayAttempted = true;
      player.mute();
      player.playVideo();
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .51;
      maybeAutoplay();
    }, { threshold: .51 });
    observer.observe(host);
    document.addEventListener("visibilitychange", maybeAutoplay);

    loadPlayerApi().then((api) => {
      if (disposed) return;
      player = new api.Player(iframe, {
        events: {
          onReady: () => { ready = true; maybeAutoplay(); },
          onStateChange: ({ data }) => { if (data === api.PlayerState.PLAYING) autoplayAttempted = true; },
        },
      });
    }).catch(() => {
      // The iframe still offers manual playback if the API script is unavailable.
    });

    return () => {
      disposed = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", maybeAutoplay);
      player?.destroy();
      iframe.remove();
    };
  }, [id]);

  return (
    <div className="hero-youtube">
      <div className="hero-youtube-player" ref={container} />
      <a href={`https://www.youtube.com/watch?v=${id}`}>Watch on YouTube</a>
    </div>
  );
}
