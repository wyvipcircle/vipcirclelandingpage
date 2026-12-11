const designs = [
  [/pool|swim|infinity|kolam/i, "M7 19h18m-18 4c2 0 2-1.5 4-1.5s2 1.5 5 1.5 3-1.5 5-1.5 2 1.5 4 1.5M11 19v-6a2 2 0 0 1 4 0m4 6v-6a2 2 0 0 1 4 0m-12 3h8"],
  [/spa|wellness|massage|sauna|ritual|yoga/i, "M16 21c-4-2-6-5-6-9 4 1 6 3 6 7 0-4 2-6 6-7 0 4-2 7-6 9Zm0 0c-4 0-7-1-9-4m9 4c4 0 7-1 9-4M14 12l2-3 2 3"],
  [/breakfast|dining|restaurant|kitchen|chef|meal|bar/i, "M7 21h18M9 18a7 7 0 0 1 14 0M8 18h16m-8-7V9m-3 14h6"],
  [/lounge|pavilion|terrace|garden|balcony/i, "M7 14l9-5 9 5H7Zm3 2v6m12-6v6M8 23h16m-11-4h6"],
  [/beach|ocean|coast|sea/i, "M7 22c2 0 2-1 4-1s3 1 5 1 3-1 5-1 2 1 4 1M10 18h12m-9 0a3 3 0 1 1 6 0m-3-8V8m5 5 2-1m-12 1-2-1"],
  [/wi[- ]?fi|internet/i, "M7 13a14 14 0 0 1 18 0M10 16a9 9 0 0 1 12 0m-9 3a4 4 0 0 1 6 0m-3 3h.01"],
  [/gym|fitness/i, "M8 13v6m3-8v10m10-10v10m3-8v6m-13-3h10"],
  [/bed|suite|room/i, "M8 22v-9m16 9v-5c0-2-1-3-3-3h-7v5m-6 0h16m-13-3h.01"],
];

export function AmenityIcon({ name }) {
  const design = designs.find(([pattern]) => pattern.test(name))?.[1] ??
    "m16 9 2.2 4.8L23 16l-4.8 2.2L16 23l-2.2-4.8L9 16l4.8-2.2L16 9Z";

  return <svg className="property-amenity-icon" viewBox="0 0 32 32" width="36" height="36" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path className="property-amenity-orbit" d="M7 25A12 12 0 1 1 25 25m-14 3h10" />
    <circle className="property-amenity-dot" cx="16" cy="4" r="1.55" />
    <path d={design} />
  </svg>;
}
