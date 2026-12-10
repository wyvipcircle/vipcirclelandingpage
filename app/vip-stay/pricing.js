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

export function startingStayRate(stay) {
  const configured = displayRate(stay.rate) || stay.trip?.units?.map((unit) => displayRate(unit?.rate)).find(Boolean);
  return configured || presentationNightlyRates.get(stay.name.trim().toLowerCase()) || "";
}

export function withActivityDisplayRate(item) {
  if (displayRate(item.rate)) return item;
  const rate = presentationActivityRates.get(item.name);
  return { ...item, rate: rate || "", presentationRate: Boolean(rate) };
}
