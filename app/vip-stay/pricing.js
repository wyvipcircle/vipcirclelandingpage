export const stayRateSources = [
  { value: "manual", label: "Manual pricing" },
  { value: "pms", label: "Follow partner PMS" },
];

const presentationNightlyRates = new Map([
  ["villa palem", "IDR 2,800,000"],
  ["uluviu", "IDR 7,900,000"],
  ["villa bugis", "IDR 3,450,000"],
  ["nor hood", "IDR 5,600,000"],
]);

const presentationActivityRates = new Map([
  ["Private dining", "IDR 950,000 / guest"],
  ["Spa treatment", "IDR 550,000 / guest"],
  ["Beach club day", "IDR 750,000 / guest"],
  ["Surf lesson", "IDR 650,000 / guest"],
]);

export function displayRate(rate) {
  return typeof rate === "string" && /\d/.test(rate) && !/on request|sample|example/i.test(rate) ? rate : "";
}

export function isWholeVilla(stay) {
  return !stay.type || stay.type === "Villa" || /villa|uluviu/i.test(stay.name);
}

export function startingStayRate(stay) {
  if (stay.rateSource === "pms") return displayRate(stay.rate);
  const configured = displayRate(stay.rate) || (!isWholeVilla(stay) && stay.trip?.units?.map((unit) => displayRate(unit?.rate)).find(Boolean));
  return configured || presentationNightlyRates.get(stay.name.trim().toLowerCase()) || "";
}

export function withActivityDisplayRate(item) {
  if (displayRate(item.rate)) return item;
  const rate = presentationActivityRates.get(item.name);
  return { ...item, rate: rate || "", presentationRate: Boolean(rate) };
}

export function linePrice(rate, quantity) {
  const match = rate?.trim().match(/^([A-Z]{3})\s+((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?)(?:\s*\/\s*\w[\w -]*)?$/);
  if (!match) return null;
  const [, currency, amount] = match;
  const cents = Math.round(Number(amount.replaceAll(",", "")) * 100) * quantity;
  return Number.isSafeInteger(cents) ? { currency, cents } : null;
}

export function money({ currency, cents }) {
  return `${currency} ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(cents / 100)}`;
}

export function priceTotals(prices) {
  const totals = new Map();
  for (const price of prices) {
    if (price) totals.set(price.currency, (totals.get(price.currency) ?? 0) + price.cents);
  }
  return totals;
}

export function priceInIdr(price, rates) {
  if (!price || price.currency === "IDR") return price;
  const rate = rates[price.currency];
  if (!rate) return price;
  const cents = Math.round(price.cents * rate / 100) * 100;
  return Number.isSafeInteger(cents) ? { currency: "IDR", cents } : null;
}
