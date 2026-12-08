const youtubeHosts = new Set([
  "youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com",
  "youtube-nocookie.com", "www.youtube-nocookie.com",
]);

export function parseHeroVideoUrl(link) {
  if (typeof link !== "string" || link.length > 2048 || !URL.canParse(link)) return null;

  const url = new URL(link);
  if (url.protocol !== "https:" || url.username || url.password) return null;

  if (url.hostname === "youtu.be" || youtubeHosts.has(url.hostname)) {
    const id = url.hostname === "youtu.be"
      ? /^\/([^/]+)\/?$/.exec(url.pathname)?.[1]
      : url.pathname === "/watch"
        ? url.searchParams.get("v")
        : /^\/(?:embed|shorts|live)\/([^/]+)\/?$/.exec(url.pathname)?.[1];

    return /^[\w-]{11}$/.test(id ?? "") ? { youtubeId: id } : null;
  }

  return /\.(mp4|webm)$/i.test(url.pathname) ? { src: link } : null;
}
