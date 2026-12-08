export const creatorPlatforms = [
  { key: "youtubeHandle", name: "YouTube", origin: "https://www.youtube.com", prefix: "/@", maxLength: 80, pattern: /^[\p{L}\p{M}\p{N}_.\-·]+$/u },
  { key: "instagramHandle", name: "Instagram", origin: "https://www.instagram.com", prefix: "/", maxLength: 30, pattern: /^[a-z\d_.]+$/i },
];

export function normalizeCreatorHandle(value, platform) {
  if (typeof value !== "string") return null;
  const input = value.trim();
  if (!input) return "";
  const handle = input.replace(/^@/, "").normalize("NFC");
  return handle.length <= platform.maxLength && platform.pattern.test(handle) && !/^\.+$/.test(handle) ? handle : null;
}

function handleFromProfileUrl(profileUrl, platform) {
  if (!profileUrl || !URL.canParse(profileUrl)) return "";
  const url = new URL(profileUrl);
  const { hostname } = new URL(platform.origin);
  const domain = hostname.replace(/^www\./, "");
  if (url.protocol !== "https:" || url.username || url.password) return "";
  if (url.hostname !== hostname && url.hostname !== domain && url.hostname !== `m.${domain}`) return "";
  if (!url.pathname.startsWith(platform.prefix)) return "";

  try {
    const path = url.pathname.slice(platform.prefix.length).replace(/\/$/, "");
    return normalizeCreatorHandle(decodeURIComponent(path), platform) ?? "";
  } catch {
    return "";
  }
}

export function withCreatorHandles(card, original) {
  const handles = Object.fromEntries(creatorPlatforms.map((platform) => {
    const { key } = platform;
    const handle = typeof card[key] === "string" ? normalizeCreatorHandle(card[key], platform)
      : handleFromProfileUrl(card.profileUrl, platform) || original?.[key];
    return [key, handle ?? ""];
  }));
  return { ...card, ...handles };
}
