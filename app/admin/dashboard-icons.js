const icons = {
  home: "m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 21v-7h6v7",
  brands: "M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 10h18 M7 14h4",
  community: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M22 21v-2a4 4 0 0 0-3-3.9 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M17 3.1a4 4 0 0 1 0 7.8",
  about: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 11v5 M12 8h.01",
  "vip-stay": "M3 18v-7m18 7v-7M3 15h18M5 11V6h14v5M3 11h18M9 11V9h6v2",
  "vip-lifestyle": "M12 3c.9 5 3.1 7.1 8 9-4.9 1.9-7.1 4-8 9-.9-5-3.1-7.1-8-9 4.9-1.9 7.1-4 8-9Z",
  faq: "M21 11.5a8.4 8.4 0 0 1-9 8.5 9 9 0 0 1-3.7-.8L3 21l1.7-5.1A8 8 0 0 1 3 11.5a9 9 0 0 1 18 0z M9.1 9a3 3 0 0 1 5.8 1c0 2-2.9 2.3-2.9 3.7 M12 16h.01",
  footer: "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M3 15h18",
  shield: "M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10z M9 12l2 2 4-4",
  external: "M13 5h6v6 M19 5l-9 9 M19 13v5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5",
  logout: "M10 17l5-5-5-5 M15 12H3 M13 4h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6",
  chevron: "m9 18 6-6-6-6",
  plus: "M12 5v14 M5 12h14",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  trash: "M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3",
  image: "M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 17l5-5 4 4 3-3 6 6 M16 8h.01",
  arrow: "M19 12H5 m7-7-7 7 7 7",
  publish: "M12 19V5 m-5 5 5-5 5 5 M5 19v2h14v-2",
};

export function Icon({ name }) {
  return (
    <svg className="cms-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name === "vip-community" ? "community" : name]} />
    </svg>
  );
}
