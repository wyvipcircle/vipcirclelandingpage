import { linePrice, money } from "./pricing";

const menus = [
  [/dining|breakfast/i, [
    ["Signature table", "Seasonal menu,Reserved seating"],
    ["Chef’s selection", "Expanded tasting menu,Welcome refreshment,Reserved seating"],
    ["Private table", "Personalized menu,Private setup,Dedicated service"],
  ]],
  [/spa/i, [
    ["Balinese reset", "Balinese massage,Herbal tea"],
    ["Restore ritual", "Full-body massage,Body polish,Herbal tea"],
    ["Private retreat", "Extended treatment,Personal consultation,Relaxation time"],
  ]],
  [/surf/i, [
    ["First waves", "Surfboard,Beach briefing,Guided lesson"],
    ["Ocean session", "Surfboard,Small-group coaching,Technique feedback"],
    ["Private surf coaching", "Private instructor,Equipment,Personalized coaching"],
  ]],
  [/picnic/i, [
    ["Coastal picnic", "Picnic setup,Light bites"],
    ["Sunset spread", "Styled picnic setup,Sharing platter,Refreshments"],
    ["Private sunset table", "Private setup,Extended menu,Dedicated host"],
  ]],
];

const defaultMenu = [
  ["Signature experience", "Activity session,Host introduction"],
  ["Extended experience", "Extended session,Refreshment,Host guidance"],
  ["Private experience", "Private session,Personalized itinerary,Dedicated host"],
];

export function activityPackages(activity) {
  if (activity.packages) return activity.packages;
  const menu = menus.find(([pattern]) => pattern.test(activity.name))?.[1] ?? defaultMenu;
  return menu.map(([name, includes], index) => {
    const base = linePrice(activity.rate, 1);
    const price = base && { ...base, cents: Math.round(base.cents * [1, 1.35, 1.75][index]) };
    const suffix = activity.rate?.match(/\s+\/\s+.+$/)?.[0] ?? "";
    return { id: String(index + 1), name, includes: includes.split(","), rate: price ? money(price) + suffix : "" };
  });
}

export function bookedActivity(activity, choice) {
  const option = choice && activityPackages(activity).find(({ id }) => id === choice.packageId);
  return option ? { ...activity, rate: option.rate, packageName: option.name, provider: option.provider || activity.provider,
    date: choice.date, sampleOffer: option.sampleOffer,
    vendorId: option.vendorId ?? activity.vendorId, depositPercent: option.vendorId ? option.depositPercent : activity.depositPercent } : activity;
}

export function activityPrice(activity, quantity) {
  return activity.requestOnly ? { currency: "IDR", cents: 0 } : linePrice(activity.rate, quantity);
}
