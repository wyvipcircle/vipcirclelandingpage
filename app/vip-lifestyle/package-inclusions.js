const illustrations = [
  [/pool|water|swim|reef|surf|snorkel|board/i, "M3 16c3 0 4-3 7-3 2 0 3 1 4 2-1-5-5-6-7-5 2-4 9-5 13 0 2 2 2 5 1 7H3Zm0 3h18v2H3Z"],
  [/meal|drink|chef|tea|cook|market|tast|breakfast|dinner|food|lunch|menu|plates/i, "M3 17h18v2H3Zm1-2a8 8 0 0 1 7-8V5a1 1 0 1 1 2 0v2a8 8 0 0 1 7 8Z"],
  [/spa|massage|polish|restorative|breathwork/i, "M12 19c-6 1-10-3-10-8 3 0 5 1 7 3-1-4 0-7 3-10 3 3 4 6 3 10 2-2 4-3 7-3 0 5-4 9-10 8Z"],
  [/photo|camera|portrait|film|record|video/i, "M4 7h4l2-2h4l2 2h4a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm8 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"],
  [/workspace|room|studio|table|lounge|daybed|seating/i, "M5 6h14a2 2 0 0 1 2 2v5h-2V9H5v4H3V8a2 2 0 0 1 2-2Zm-2 9h18v3h-2v2h-2v-2H7v2H5v-2H3Z"],
  [/wifi|wi-fi|internet/i, "M2 8a16 16 0 0 1 20 0l-2 2a13 13 0 0 0-16 0Zm4 4a10 10 0 0 1 12 0l-2 2a7 7 0 0 0-8 0Zm3 4a5 5 0 0 1 6 0l-3 4Z"],
  [/guide|tour|route|itinerary|location|stop|visit/i, "M12 2a7 7 0 0 1 7 7c0 5-7 12-7 12S5 14 5 9a7 7 0 0 1 7-7Zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"],
  [/training|coaching|fitness|mobility|movement|recovery|practice/i, "M2 9h2v6H2Zm3-3h3v12H5Zm4 5h6v2H9Zm7-5h3v12h-3Zm4 3h2v6h-2Z"],
  [/clay|bowl|wax|craft|ring|silver|batik|polishing/i, "m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"],
];

export function PackageInclusions({ includes }) {
  if (!includes.length) return null;
  return <div className="lifestyle-inclusions">
    <p>What’s included</p>
    <ul>
      {includes.map((item, index) => <li key={index}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
          <path d={illustrations.find(([pattern]) => pattern.test(item))?.[1] || "M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm-1 12-3-3-1.5 1.5 4.5 4.5 6.5-7-1.5-1.5Z"} />
        </svg>
        <span>{item}</span>
      </li>)}
    </ul>
  </div>;
}
