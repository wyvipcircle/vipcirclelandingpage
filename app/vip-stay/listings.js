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

export function visibleListings(cards) {
  const featured = ["villa palem", "uluviu", "villa bugis"];
  const selected = featured.flatMap((name) => cards.filter((card) => card.name.trim().toLowerCase() === name));
  return [...selected, ...cards.filter((card) => !selected.includes(card))].slice(0, 6);
}
