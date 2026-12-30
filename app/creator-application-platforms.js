export const creatorApplicationPlatforms = [
  { key: "instagram", label: "Instagram", example: "https://www.instagram.com/yourname", host: "instagram.com", path: /^\/[a-z\d._]{1,30}\/?$/i },
  { key: "tiktok", label: "TikTok", example: "https://www.tiktok.com/@yourname", host: "tiktok.com", path: /^\/@[a-z\d._]{1,24}\/?$/i },
  { key: "youtube", label: "YouTube", example: "https://www.youtube.com/@yourname", host: "youtube.com", path: /^\/(?:@|(?:channel|c|user)\/)[^/]+\/?$/i },
];
