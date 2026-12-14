import { communityEvents, communityFaqGroups, communityRequirements, faqGroups, joinApplicationLabels, lifestyleFaqGroups, lifestyleRequirements, partners, propertyQuestions, showcase, vipStayFaqGroups, vipStayRequirements } from "../content";

export const sampleBrands = [
  { name: "Arunelle", style: "serif" },
  { name: "Telavora", style: "spaced" },
  { name: "Maison Veloura", style: "italic" },
  { name: "Sora Nalu", style: "bold" },
];

export const brandSlots = [...partners, ...sampleBrands];

const text = (label, value, kind = "text") => ({ label, value, kind });
const long = (label, value) => text(label, value, "long");
const image = (label, file) => text(label, file ? `/media/${file}` : "", "image");
const heroPhoto = (label, file, removable = false) => ({ ...image(label, file), hero: true, removable });

export const homepageHeroPhotos = {
  heroImage: heroPhoto("Hero photo 1", "home-coast.webp", true),
  heroImage2: heroPhoto("Hero photo 2 (optional)", "about-cabana.webp", true),
  heroImage3: heroPhoto("Hero photo 3 (optional)", "host-dinner.webp", true),
};

function group(title, fields) {
  return { title, fields };
}

function heading(prefix, label, title, accent, description) {
  return {
    [prefix + "Label"]: text("Section label", label),
    [prefix + "Title"]: text("Heading before highlighted words", title),
    [prefix + "Accent"]: text("Highlighted words", accent),
    ...(description ? { [prefix + "Description"]: long("Description", description) } : {}),
  };
}

const faqCopy = [
  "Clear answers about fees, commissions, and what a partnership involves.",
  "Frequently Asked",
  "Questions.",
];

const audiences = [
  ["For Villas & Hotels", "villa-palem.webp", "Turn influencer exposure into measurable bookings, reach new audiences, and reduce reliance on traditional ads."],
  ["For Influencers", "creator-friends.webp", "Turn your audience into an ongoing business. Earn commissions from eligible villa bookings, local experiences, and services."],
  ["For Local Vendors", "surf-bali.webp", "Connect with travelers already planning their trips, from massages and private dining to surf lessons and airport transfers."],
];

export const onboarding = [
  {
    title: "For VIP Stay", intent: "partner", button: joinApplicationLabels.partner,
    steps: [
      ["Create your profile", "Add your property photos, accommodation options, and commission terms."],
      ["Partner with creators", "Work with travel creators who can introduce your property to their audiences."],
      ["Get direct bookings", "Track creator referrals and pay commission on eligible stays."],
    ],
  },
  {
    title: "For VIP Influencer", intent: "creator", button: joinApplicationLabels.creator,
    steps: [
      ["Sign up free", "Tell us about yourself, your audience, and where you share content."],
      ["Find stays to share", "Choose properties that suit your audience and share them with a tracking link."],
      ["Earn on every stay", "Earn commission on eligible bookings made through your links."],
    ],
  },
  {
    title: "For VIP Vendor", intent: "vendor", button: joinApplicationLabels.vendor,
    steps: [
      ["Apply as a vendor", "Tell us about your business, where you operate, and the services you offer."],
      ["Create three packages", "Give travelers three options with clear pricing, availability, and inclusions."],
      ["Reach travelers", "Offer experiences such as spa treatments, surf lessons, or private dining as stay add-ons."],
    ],
  },
];

const home = [
  group("Hero", {
    heroAccent: text("First line", "The Future of Travel"),
    heroTitle: text("Second line", "Isn’t Searched. It’s Followed."),
    heroDescription: long("Description", "Influencers are reshaping how travelers discover destinations, book exceptional stays, and experience the world."),
    ...homepageHeroPhotos,
    heroStay: text("Stay button", "Browse VIP Stays"),
    heroCreator: text("Creator button", "Join as a VIP Influencer"),
  }),
  group("Featured stays", heading("featuredStay", "VIP Stay", "Find your Bali", "hideaway.",
    "Explore private villas, from quiet countryside estates to poolside retreats.")),
  group("Travel trends", heading("travel", "The New Era of Travel", "Why influencers are a", "game-changer",
    "Travelers don’t just want somewhere to stay. They want to experience the destinations, villas, restaurants, and adventures they see through creators they trust.")),
  group("Why VIPCIRCLE", {
    ...heading("audience", "Why VIPCIRCLE", "Why", "vipcircle", "We connect influential creators, exceptional properties, and local experiences in one seamless booking and commission ecosystem."),
    audienceTail: text("Heading after highlighted words", "changes the game"),
  }),
  ...audiences.map(([title, file, copy], index) => group(title, {
    [`audience${index}Title`]: text("Card title", title),
    [`audience${index}Copy`]: long("Card description", copy),
    [`audience${index}Image`]: image("Card photo", file),
  })),
  group("VIP Stay destinations", heading("stay", "VIP Stay", "Find your next", "stay.",
    "Explore villas, boutique hotels, and resorts by destination.")),
  group("VIPCIRCLE Lifestyle", {
    ...heading("experience", "VIPCIRCLE Lifestyle", "Live Bali like a", "VIP.", "From beachfront afternoons to private tables, discover experiences for the way you like to spend your time in Bali."),
    experienceButton: text("Explore button", "Explore VIPCIRCLE Lifestyle"),
  }),
  group("How it works", heading("works", "Partner with VIPCIRCLE", "How it", "works.", "List your property, share stays with your audience, or offer experiences travelers can add to their trip.")),
  ...onboarding.map(({ title, button, steps }, index) => group(title, {
    [`onboarding${index}Title`]: text("Card title", title),
    [`onboarding${index}Button`]: text("Button", button),
    ...Object.fromEntries(steps.flatMap(([name, copy], step) => [
      [`onboarding${index}Step${step}Title`, text(`Step ${step + 1} title`, name)],
      [`onboarding${index}Step${step}Copy`, long(`Step ${step + 1} description`, copy)],
    ])),
  })),
  group("Homepage FAQ", heading("faq", "FAQ", faqCopy[1], faqCopy[2], faqCopy[0])),
];

const about = [
  group("Hero", {
    heroAccent: text("First line", "Every great trip"),
    heroTitle: text("Second line", "has a circle behind it."),
    heroDescription: long("Description", "The creators who inspire it, the villas that host it, the locals who make it unforgettable. This is why we built VIPCIRCLE."),
    heroImage: heroPhoto("Hero image", "about-cabana.webp"),
  }),
  group("Why we started", {
    ...heading("story", "Why We Started", "Travel moved to creators. The system", "didn’t."),
    storyOpening: long("Opening paragraph", "Somewhere along the way, a trip stopped starting with a search bar. It started with a reel, a story, a friend’s tip from a rooftop in Canggu."),
    storyBody: long("Second paragraph", "Up close in Bali, we saw the gap. Creators sent guests to villas and earned nothing. Hosts paid for exposure they couldn’t measure. And the chefs, therapists and surf coaches who make a stay unforgettable never reached the traveler at all."),
    storyConclusion: long("Highlighted paragraph", "Everyone was helping the trip happen. No one was sharing in it."),
  }),
  group("The idea", {
    ...heading("idea", "The Idea", "What if everyone who", "shared in it", "That question became VIPCIRCLE, one ecosystem where creators earn, properties get measurable bookings, and local vendors meet travelers who are already on their way. Commission is paid only when a guest actually stays."),
    ideaMiddle: text("Second heading line", "makes a trip happen"),
    ideaImage: image("Feature image", "shared-idea.webp"),
  }),
  group("Our vision", heading("vision", "Our Vision", "One circle. Every part of the", "trip.", "Our vision is simple. The people who inspire travel, host it and shape it belong in the same circle. VIPCIRCLE starts with stays and lifestyle, and grows into community, access and rewards.")),
  group("Our roots", {
    ...heading("roots", "Our Roots", "Ideas from the island.", "Standards"),
    rootsTail: text("Heading after highlighted words", "we share."),
    rootsImage: image("Roots image", "bali-origins.webp"),
    rootsAlt: text("Image description", "Illustration of friends meeting in a Bali pavilion"),
    rootsStory: long("Bali origin paragraph", "Bali is where creators, villa hosts and local vendors already cross paths over morning coffee, at sunset, and mid-shoot. Every idea behind VIPCIRCLE began in conversations like these, on the island, with the people we build for."),
    rootsStandards: long("Accountability paragraph", "VIPCIRCLE is built on clear terms, tracked bookings, and confirmed payouts so every partner knows what to expect."),
  }),
];

function faqKey(item, groupIndex, index) {
  const shared = propertyQuestions.indexOf(item);
  return shared >= 0 ? `partnership${shared}` : `q${groupIndex}item${index}`;
}

function faqContentGroups(groups) {
  return groups.map(({ title, items }, groupIndex) => group(title, Object.fromEntries(
    items.flatMap((item, index) => {
      const key = faqKey(item, groupIndex, index);
      return [
        [key + "Title", text(`Question ${index + 1}`, item.question)],
        ...item.answer.map(({ text: copy }, paragraph) => [
          key + "Body" + paragraph, long(`Answer ${index + 1}, paragraph ${paragraph + 1}`, copy),
        ]),
      ];
    }),
  )));
}

const faq = [
  group("Hero", {
    heroTitle: text("Heading before highlighted words", "Questions,"),
    heroAccent: text("Highlighted words", "answered"),
    heroDescription: long("Description", faqCopy[0]),
    heroImage: heroPhoto("Hero image", "faq-party.webp"),
  }),
  ...faqContentGroups(faqGroups),
];

const vipStay = [
  group("Hero", {
    heroTitle: text("Heading before highlighted words", "Exceptional stays."),
    heroAccent: text("Highlighted words", "Yours to discover."),
    heroDescription: long("Description", "Explore private villas, boutique hotels, and resorts, and request your stay directly with VIPCIRCLE."),
    heroImage: heroPhoto("Hero image", "villa-palem.webp"),
  }),
  group("About VIP Stay", heading("about", "For Property Partners", "Bring your property", "into the Circle.",
    "Guests can discover your property through the VIP Stay directory or creator recommendations. VIPCIRCLE receives direct booking requests and tracks qualifying creator referrals under your partnership terms.")),
  group("Property requirements", {
    ...Object.fromEntries(vipStayRequirements.flatMap(([title, copy], index) => [
      [`requirement${index}Title`, text(`Requirement ${index + 1}`, title)],
      [`requirement${index}Copy`, long(`Requirement ${index + 1} description`, copy)],
    ])),
  }),
  group("Stay listings", heading("listings", "VIP Stay", "Discover your next", "escape.",
    "Explore handpicked stays, from private pool villas to quiet hillside retreats.")),
  ...faqContentGroups(vipStayFaqGroups),
];

const vipLifestyle = [
  group("Hero", {
    heroTitle: text("Heading before highlighted words", "Experience Bali."),
    heroAccent: text("Highlighted words", "Like a local."),
    heroDescription: long("Description", "Discover the people and places that make a stay in Bali memorable, from private dinners and surf lessons to spa days and island adventures."),
    heroImage: heroPhoto("Hero image", "lifestyle-club.webp"),
  }),
  group("About VIP Lifestyle", heading("about", "About VIP Lifestyle", "Local experiences", "throughout your stay.",
    "VIP Lifestyle brings Bali’s experiences and local providers into one directory. Explore each category and check directly with the provider for availability and details.")),
  group("Vendor requirements", Object.fromEntries(lifestyleRequirements.flatMap(([title, copy], index) => [
    [`requirement${index}Title`, text(`Requirement ${index + 1}`, title)],
    [`requirement${index}Copy`, long(`Requirement ${index + 1} description`, copy)],
  ]))),
  ...faqContentGroups(lifestyleFaqGroups),
];

const vipCommunity = [
  group("Hero", {
    heroTitle: text("Heading before highlighted words", "Good trips start"),
    heroAccent: text("Highlighted words", "with good people."),
    heroDescription: long("Description", "Meet the creators telling Bali’s stories and get a first look at the gatherings that could bring the Circle together."),
    heroImage: heroPhoto("Hero image", "creator-friends.webp"),
  }),
  group("About VIP Community", heading("about", "About VIP Community", "Meet the people", "behind the trip.",
    "VIP Community brings travel creators, local hosts, and experience partners together in Bali to share ideas, meet in person, and find ways to work together.")),
  group("Creator requirements", Object.fromEntries(communityRequirements.flatMap(([title, copy], index) => [
    [`requirement${index}Title`, text(`Requirement ${index + 1}`, title)],
    [`requirement${index}Copy`, long(`Requirement ${index + 1} description`, copy)],
  ]))),
  ...communityEvents.map(({ name, type, image: file, detailImage, description, agenda }, index) => group(`Gathering · ${name}`, {
    [`event${index}Name`]: text("Event title", name),
    [`event${index}Type`]: text("Event type", type),
    [`event${index}Description`]: long("Event description", description),
    [`event${index}Photo`]: heroPhoto("Gathering cover photo", file),
    [`event${index}DetailPhoto`]: image("Program photo", detailImage),
    [`event${index}Date`]: { ...text("Date and time (optional)", ""), optional: true },
    [`event${index}Venue`]: { ...text("Venue (optional)", ""), optional: true },
    [`event${index}RsvpUrl`]: { ...text("RSVP link (available once date and venue are set)", "", "url"), optional: true },
    ...Object.fromEntries(agenda.flatMap(([title, copy], position) => [
      [`event${index}Agenda${position}Title`, { ...text(`Program moment ${position + 1}`, title), optional: true }],
      [`event${index}Agenda${position}Description`, { ...long(`Program moment ${position + 1} description`, copy), optional: true }],
    ])),
  })),
  ...faqContentGroups(communityFaqGroups),
];

export function applyFaqContent(groups, values) {
  return groups.map(({ title, items }, groupIndex) => ({
    title,
    items: items.map((item, index) => {
      const key = faqKey(item, groupIndex, index);
      return {
        question: values[key + "Title"],
        answer: item.answer.map((paragraph, position) => ({ ...paragraph, text: values[key + "Body" + position] })),
      };
    }),
  }));
}

export const cmsSections = {
  home: { title: "Homepage", path: "/", groups: home },
  "stay-destinations": { title: "VIP Stay Destinations", path: "/#destinations", groups: [] },
  brands: { title: "Client logos", path: "/#partners-title", groups: [
    ...brandSlots.map(({ name, image: file }, index) => group(`Logo slot ${index + 1}`, {
      [`brand${index}Name`]: text("Brand name", name),
      [`brand${index}Image`]: image("Logo image", file),
      [`brand${index}Sample`]: text("Hide demonstration logo from homepage", index >= partners.length, "boolean"),
    })),
  ] },
  community: { title: "Homepage creator showcase", path: "/#showcase", groups: [
    group("Section heading", {
      ...heading("heading", "VIP Community", "Let your next guests", "picture", "Give potential guests a closer look at the stays and experiences your property makes possible."),
      headingTail: text("Heading after highlighted words", "themselves here."),
    }),
    ...showcase.map(({ title, image: file, description }, index) => group(title, {
      [`card${index}Title`]: text("Card title", title),
      [`card${index}Image`]: image("Card photo", file),
      [`card${index}Video`]: text("Card video (optional)", "", "video"),
      [`card${index}Alt`]: text("Image description", description),
    })),
  ] },
  about: { title: "About Us", path: "/about-us", groups: about },
  "vip-stay": { title: "VIP Stay", path: "/vip-stay", groups: vipStay },
  "vip-lifestyle": { title: "VIP Lifestyle", path: "/vip-lifestyle", groups: vipLifestyle },
  "vip-community": { title: "VIP Community", path: "/vip-community", groups: vipCommunity },
  "community-gallery": { title: "VIP Community Gallery", path: "/vip-community#community-gallery", groups: [
    group("Gallery heading", heading("heading", "Community gallery", "Bali, through", "our lens.",
      "A closer look at the places, people, and moments that give the Circle its character.")),
  ] },
  faq: { title: "FAQ", path: "/faq", groups: faq },
  footer: { title: "Footer", path: "/", groups: [
    group("Contact and brand", {
      description: long("Company description", "VIPCIRCLE brings together Bali’s villa hosts, experience partners, and creatives who share a taste for exceptional hospitality. Discover a curated collection of remarkable private villas and signature experiences, all available to book directly with us."),
      email: text("Contact email", "hello@vipcircle.com", "email"),
      location: text("Location", "Bali, Indonesia"),
      hours: text("Business hours", "Mon–Fri, 09:00–18:00 WITA"),
    }),
  ] },
};

export function sectionFields(section) {
  if (!Object.hasOwn(cmsSections, section)) return null;
  return Object.assign({}, ...cmsSections[section].groups.map(({ fields }) => fields));
}

export function defaultValues(section) {
  return Object.fromEntries(Object.entries(sectionFields(section)).map(([key, field]) => [key, field.value]));
}
