const regions = new Intl.DisplayNames("en", { type: "region", fallback: "none" });

export function countryName(code) {
  return typeof code === "string" && /^[A-Z]{2}$/.test(code) && code !== "ZZ" ? regions.of(code) : undefined;
}

export function stayDestinations(cards) {
  const countries = new Map();
  for (const { country, photo } of cards) {
    const name = countryName(country);
    if (!name) continue;
    const destination = countries.get(country);
    if (destination) destination.count++;
    else countries.set(country, { country, name, photo, count: 1 });
  }
  return [...countries.values()].sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export const stayFields = [
  { key: "country", label: "Country code (e.g. ID)", max: 2 },
  { key: "location", label: "Location (e.g. Ungasan, Bali)", max: 80 },
  { key: "bedrooms", label: "Bedrooms", max: 3, number: true },
  { key: "bathrooms", label: "Bathrooms", max: 3, number: true },
  { key: "area", label: "Area in square metres", max: 6, number: true },
  { key: "guests", label: "Maximum guests", max: 3, number: true },
  { key: "rate", label: "Manual starting nightly rate with currency (e.g. IDR 4,500,000)", max: 32 },
];

const publishedStays = [
  ["property0", "Villa Palem", { bedrooms: "5", bathrooms: "5", area: "960" }],
  ["property1", "Uluviu", { bedrooms: "6", bathrooms: "7", area: "820" }],
  ["property3", "Villa Bugis", { bedrooms: "4", bathrooms: "4", area: "540" }],
  ["asvara-villa-keiki", "Asvara Villa Keiki"],
  ["the-young-villas", "The Young Villas"],
  ["balitecture", "Balitecture"],
];

export function visibleListings(cards) {
  return publishedStays.flatMap(([id, name, facts]) => {
    const card = cards.find((entry) => entry.name.trim().toLowerCase() === name.toLowerCase())
      || cards.find((entry) => entry.id === id);
    return card ? [{ ...facts, ...card }] : [];
  });
}
