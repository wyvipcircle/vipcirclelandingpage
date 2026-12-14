const paths = {
  arrow: "M4 12h15m-6-6 6 6-6 6",
  upRight: "M6 18 18 6M8 6h10v10",
  down: "m6 9 6 6 6-6",
  left: "m14 6-6 6 6 6",
  right: "m10 6 6 6-6 6",
  calendar: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm2-2v4m10-4v4M3 10h18",
  car: "m5 10 2-5h10l2 5M3 15v-3a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm3 2v2m12-2v2M7 14h.01M17 14h.01",
  signal: "M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a4.5 4.5 0 0 1 6 0m-3 4h.01",
  close: "m6 6 12 12M18 6 6 18",
  pin: "M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  house: "m3 11 9-8 9 8M5 10v10h14V10m-9 10v-6h4v6",
  bed: "M3 18V7m18 11v-7a2 2 0 0 0-2-2H9v6M3 15h18M5 12h.01",
  bath: "M3 12h18m-16 0V5a2 2 0 0 1 4 0v1m-5 6v3a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-3m-14 7-1 2m14-2 1 2",
  area: "M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4M8 16l8-8",
  users: "M15 20v-2a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v2m16 0v-2a3 3 0 0 0-2-3m-5-7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3-3a3 3 0 0 1 0 6",
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  check: "m5 12 4 4L19 6",
  play: "m9 5 11 7-11 7V5Z",
  external: "M13 5h6v6m0-6-8 8m6 0v6H5V7h6",
};

export function StayIcon({ name }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
