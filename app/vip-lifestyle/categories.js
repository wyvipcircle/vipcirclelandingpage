export const lifestyleEditorial = {
  nightlife: {
    title: "Beach Club Access",
    description: "Oceanfront tables, unhurried afternoons, and evenings at Bali’s beach clubs.",
    preview: ["Sunset Daybed", "An afternoon by the water, with time to stay for the sunset set."],
  },
  spa: {
    title: "Spa & Rituals",
    description: "Balinese treatments and quiet spaces for a pause in the middle of your stay.",
    preview: ["Balinese Reset", "A tailored massage and a quiet moment over herbal tea."],
  },
  surf: {
    title: "Surf Sessions",
    description: "Time in the water with local instructors who know the breaks and read the tides.",
    preview: ["First Waves", "A guided lesson with time for beach practice and coaching in the water."],
  },
  coworking: {
    title: "Island Workspaces",
    description: "Thoughtful places to take a call, settle into a project, or bring your team together.",
    preview: ["Workday Pass", "A dedicated place to work for the day, with room for calls and breaks."],
  },
  dining: {
    title: "Private Dining",
    description: "Chef-led meals, intimate tables, and menus shaped around the people you’re sharing them with.",
    preview: ["Dinner at the Villa", "A private chef prepares a seasonal menu for your table."],
  },
  photography: {
    title: "Photography & Film",
    description: "Work with local photographers and filmmakers to capture a stay, a celebration, or a story worth keeping.",
    preview: ["The Bali Portrait Session", "A guided portrait session timed for softer light and quieter locations."],
  },
  excursions: {
    title: "Island Excursions",
    description: "Spend a day on the water or inland, with time to linger at the stops that interest you.",
    preview: ["A Day on the Water", "A coastal itinerary built around a swim, a slow lunch, and the return to shore."],
  },
  tours: {
    title: "Private Tours & Guides",
    description: "See Bali through the eyes of a local guide, with an itinerary shaped around what you’re curious about.",
    preview: ["Bali at First Light", "A guided morning route with a quiet viewpoint and a stop for breakfast."],
  },
  yoga: {
    title: "Yoga & Mindful Movement",
    description: "Make time for guided practice, from a gentle morning flow to a private session at your villa.",
    preview: ["Morning Flow at the Villa", "A private session paced around your group’s experience."],
  },
  fitness: {
    title: "Fitness & Performance",
    description: "Train at local studios or work with a coach to keep your routine while you’re in Bali.",
    preview: ["Personal Training Session", "One-on-one coaching focused on your goals and preferred training style."],
  },
};

export function lifestyleCategoryHref(id) {
  return `/vip-lifestyle/${encodeURIComponent(id)}`;
}

export const maxLifestylePackages = 30;
export const lifestylePackageFields = [
  { key: "name", label: "Package name", max: 80 },
  { key: "provider", label: "Provider (optional)", max: 100 },
  { key: "description", label: "Description (optional)", max: 400 },
  { key: "rate", label: "Price with currency (optional)", max: 64 },
  { key: "url", label: "HTTPS details or booking link (optional)", max: 500 },
];
