export const lifestyleEditorial = {
  nightlife: {
    title: "Beach Club Access",
    description: "Oceanfront tables, unhurried afternoons, and evenings at Bali’s beach clubs.",
    previewProviders: ["Tide House", "Solara Coast", "Afterglow Club"],
    previewPackages: [
      ["Oceanfront Daybed", "A reserved daybed with pool access for a slow afternoon by the coast.", "poolside-morning.webp"],
      ["Golden Hour Table", "A table for sunset drinks and small plates with a view of the coast.", "experience-sunset.webp"],
      ["After Dark Lounge", "A reserved lounge for your group during the evening music set.", "lifestyle-club.webp"],
    ],
  },
  spa: {
    title: "Spa & Rituals",
    description: "Balinese treatments and quiet spaces for a pause in the middle of your stay.",
    previewProviders: ["Sora Rituals", "Stillwater Spa", "Maison Rasa"],
    previewPackages: [
      ["Balinese Reset", "A full-body Balinese massage followed by herbal tea.", "lifestyle-spa.webp"],
      ["Rest & Restore", "A body polish and restorative massage with time to rest between treatments.", "experience-spa.webp"],
      ["Ritual for Two", "A side-by-side massage for two in a private treatment room.", "spa-day.webp"],
    ],
  },
  surf: {
    title: "Surf Sessions",
    description: "Time in the water with local instructors who know the breaks and read the tides.",
    previewProviders: ["Southline Surf", "Reef & Rise", "Dawn Break"],
    previewPackages: [
      ["First Waves", "A beginner lesson with a board, beach practice, and in-water coaching.", "lifestyle-surf.webp"],
      ["Break Reading", "A private session covering positioning, timing, and wave selection.", "surf-bali.webp"],
      ["Surf & Review", "A guided session followed by a video review of your technique."],
    ],
  },
  coworking: {
    title: "Island Workspaces",
    description: "Thoughtful places to take a call, settle into a project, or bring your team together.",
    previewProviders: ["Common Tide", "Palm Desk", "Studio Hours"],
    previewPackages: [
      ["Workday Pass", "A day at a shared workspace with Wi-Fi and a quiet spot for calls."],
      ["Focus Studio", "A private room for calls, recording, or uninterrupted project time."],
      ["Team Retreat", "A meeting space for a small team, with a break area and room to plan together."],
    ],
  },
  dining: {
    title: "Private Dining",
    description: "Chef-led meals, intimate tables, and menus shaped around the people you’re sharing them with.",
    previewProviders: ["Salt & Tamarind", "Table Sore", "Dapur Atelier"],
    previewPackages: [
      ["Dinner at the Villa", "A private chef prepares a seasonal menu at your villa.", "host-dinner.webp"],
      ["Chef’s Tasting Table", "A multi-course menu built around local ingredients and the chef’s seasonal selections."],
      ["A Table for the Occasion", "A shared menu and table setup for a celebration with your group.", "community-shared-table.webp"],
    ],
  },
  photography: {
    title: "Photography & Film",
    description: "Work with local photographers and filmmakers to capture a stay, a celebration, or a story worth keeping.",
    previewProviders: ["Lightwell Studio", "Sore Stories", "Bali in Frame"],
    previewPackages: [
      ["The Bali Portrait Session", "A guided portrait session timed for softer light and a quieter setting."],
      ["A Stay in Frames", "An editorial shoot focused on your villa, its details, and time spent there.", "villa-tour.webp"],
      ["Celebration Film", "Short-form video coverage of a private gathering or special occasion.", "creator-friends.webp"],
    ],
  },
  excursions: {
    title: "Island Excursions",
    description: "Spend a day on the water or inland, with time to linger at the stops that interest you.",
    previewProviders: ["Blue Passage", "South Bay Charters", "Island Atlas"],
    previewPackages: [
      ["A Day on the Water", "A coastal itinerary with time to swim and stop for lunch."],
      ["Reef & Cove", "A guided snorkeling outing with equipment and a route set around sea conditions."],
      ["Sunset Passage", "A late-afternoon coastal trip planned around sunset.", "home-coast.webp"],
    ],
  },
  tours: {
    title: "Private Tours & Guides",
    description: "See Bali through the eyes of a local guide, with an itinerary shaped around what you’re curious about.",
    previewProviders: ["Field Notes Bali", "Teras Journeys", "Slow Road Bali"],
    previewPackages: [
      ["Bali at First Light", "A guided morning route with a viewpoint and a stop for breakfast.", "sunset.webp"],
      ["Villages & Craft", "A private route through local villages with a visit to an artisan workshop."],
      ["Bali by Design", "A guide builds a day around the places and stories your group wants to explore.", "bali-origins.webp"],
    ],
  },
  yoga: {
    title: "Yoga & Mindful Movement",
    description: "Make time for guided practice, from a gentle morning flow to a private session at your villa.",
    previewProviders: ["Soma Practice", "Still Palm", "Sore Movement"],
    previewPackages: [
      ["Morning Flow at the Villa", "A private yoga session paced for your group and held at your stay."],
      ["Restorative Practice", "A slow, prop-supported session with gentle postures and guided breathwork."],
      ["Small Group Flow", "A studio session for your group with variations for different experience levels."],
    ],
  },
  fitness: {
    title: "Fitness & Performance",
    description: "Train at local studios or work with a coach to keep your routine while you’re in Bali.",
    previewProviders: ["Forma Bali", "Tempo House", "Stronger Studio"],
    previewPackages: [
      ["Personal Training", "One-on-one coaching with a session built around how you like to train."],
      ["Strength for Two", "A coached strength session for two, with loads adjusted to each person."],
      ["Mobility & Recovery", "Guided mobility work and a recovery routine you can take back to your stay."],
    ],
  },
  cooking: {
    title: "Balinese Cooking Classes",
    description: "Cook with local ingredients, learn the spice pastes behind Balinese dishes, and sit down to the meal you made.",
    previewProviders: ["Dapur Pagi", "Sore Spice Kitchen", "Teras Rasa"],
    previewPackages: [
      ["A Balinese Kitchen", "Make a spice paste and prepare a traditional meal in a guided hands-on class."],
      ["Market to Table", "Pick out produce with your host, then prepare lunch together."],
      ["Private Villa Cooking Class", "Cook a Balinese menu with a chef in the comfort of your villa."],
    ],
  },
  workshops: {
    title: "Artisan Workshops",
    description: "Spend time in a local studio and learn to work with clay, wax, or silver alongside a maker.",
    previewProviders: ["Studio Tanah", "Cap Sore", "Bengkel Perak"],
    previewPackages: [
      ["Clay by Hand", "Shape a small bowl while learning the basics of working with clay."],
      ["Batik at the Studio", "Draw a motif with wax and dye a small piece of fabric to take home."],
      ["Make a Silver Ring", "Learn to shape, texture, and polish a simple silver ring."],
    ],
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
  { key: "includes", label: "Inclusions (one per line, optional)", max: 600 },
  { key: "rate", label: "Price with currency (optional)", max: 64 },
  { key: "url", label: "HTTPS details or booking link (optional)", max: 500 },
];
