export const partners = [
  { name: "Panorama Landscape Hotel Tahko", image: "panorama.webp" },
  { name: "V8 Hotel Motorworld Region Stuttgart", image: "v8-hotel.webp" },
  { name: "Regatta Spa Hotel", image: "regatta.webp" },
  { name: "RUNO", image: "runo.webp" },
];

export const showcase = [
  { title: "Spa day", image: "spa-day.webp", description: "Spa treatments in an open-air pavilion overlooking the ocean" },
  { title: "Villa tour", image: "villa-tour.webp", description: "A creator by the entrance to a tropical villa" },
  { title: "Poolside morning", image: "poolside-morning.webp", description: "Two guests at a bright white villa with a curved pool" },
  { title: "Breakfast", image: "breakfast.webp", description: "A guest in a tiled pool with a floating breakfast" },
  { title: "Sunset", image: "sunset.webp", description: "A mountain and clouds seen from a lookout at sunset" },
];

const qa = (question, ...paragraphs) => ({
  question,
  answer: paragraphs.map((paragraph) => typeof paragraph === "string" ? { text: paragraph } : paragraph),
});

const fees = qa("Are there any upfront or monthly fees?", "No. VIPCIRCLE does not charge registration, setup, or monthly subscription fees.");
const benefit = qa("How does my property benefit?", "Creators introduce your property to new audiences. Tracked referrals help you see which creator content leads to bookings.");
const commission = qa("When does my property pay commission?", "Only when a guest actually stays. You never pay commission on clicks or inquiries alone.");
const experiences = qa("What experiences can we offer guests?", "Examples include beach club access, spa days, private dining, surf lessons and airport transfers. Availability varies by destination and provider.");
const cancellations = qa("How are cancellations and commission payments handled?", "Commission is tied to completed stays. Your partnership terms explain how cancellations, changes and payout timing are handled.");

export const propertyQuestions = [
  qa(
    "Are there any upfront or monthly fees?",
    "No. Joining VIP CIRCLE is completely free. There are no registration, setup, or monthly subscription fees.",
    "Our business model is performance-based, meaning VIP CIRCLE earns revenue through qualifying bookings, referrals, and participating partner services.",
  ),
  qa(
    "How does my property benefit?",
    "VIP CIRCLE connects your property with travel influencers who introduce your villa or hotel to new audiences, helping attract potential guests and generate direct booking opportunities.",
    "Beyond accommodations, our network of local experiences and services creates additional revenue opportunities through guest referrals, from spa treatments and private chefs to tours, transportation, and exclusive VIP experiences.",
    { text: "More exposure. More booking opportunities. More ways to earn.", emphasis: true },
  ),
  qa(
    "When does my property pay commission?",
    "VIP CIRCLE operates on a performance-based commission model. Your property pays commissions only on qualifying bookings or referrals generated through our network, not simply for advertising or exposure.",
    "Commission rates, eligible reservations, and payment schedules are clearly outlined in your partnership agreement, so you know exactly what to expect.",
    { text: "No upfront marketing costs. You pay for results, not promises.", emphasis: true },
  ),
  qa(
    "What experiences and services can we offer our guests?",
    "VIP CIRCLE connects your guests with a curated network of local experiences and services, including beach clubs, spa treatments, private chefs, restaurants, airport transfers, surf lessons, sightseeing tours, wellness activities, and exclusive VIP experiences.",
    "Our goal is to enhance every guest's stay while creating additional referral and commission opportunities for participating properties, influencers, and local vendors.",
    "Available experiences and services vary by location and participating partners.",
  ),
  qa(
    "How are cancellations and commission payments handled?",
    "Our goal is to keep commission payments fair, transparent, and straightforward.",
    "For accommodation bookings, commissions are generally calculated after a guest completes their stay, helping account for cancellations, refunds, and no-shows.",
    "Any applicable cancellation policies, commission adjustments, and payment schedules are clearly outlined in your partnership agreement before you join.",
  ),
  qa(
    "How does the influencer partnership program work?",
    "VIP CIRCLE connects participating properties with travel influencers and content creators who can introduce your villa or hotel to their audiences.",
    "Creators can promote participating properties through social media, travel content, and personalized recommendations, helping travelers discover accommodations and experiences.",
    "Qualifying reservations and referrals can generate commissions according to the agreed partnership terms.",
  ),
  qa(
    "Can my property earn additional revenue from local experiences?",
    "Yes. VIP CIRCLE is designed to create revenue opportunities beyond accommodation bookings.",
    "Through our local vendor marketplace, participating properties can introduce guests to services such as spa treatments, restaurants, transportation, excursions, and private experiences.",
    "When a qualifying referral generates a completed purchase, participating partners may earn an additional commission based on their agreement.",
  ),
  qa(
    "How do I get started with VIP CIRCLE?",
    "Getting started is simple. Contact our partnership team and tell us about your property.",
    "We'll discuss your accommodation, target guests, influencer marketing opportunities, and available local experiences.",
    "Once partnership terms are agreed upon, we'll guide you through the onboarding process and help you explore opportunities to grow your property's visibility and revenue.",
    { text: "Join VIP CIRCLE and discover a smarter way to connect with travelers.", emphasis: true },
  ),
];

export const faqGroups = [
  { title: "General", items: [
    qa("What is VIPCIRCLE?", "VIPCIRCLE is a circle for creators, villa hosts and local vendors. We connect influential creators, exceptional properties and local experiences in one seamless booking and commission ecosystem. Born in Bali."),
    qa("How does it work?", "Properties list their stays, creators share them using tracked links, and travelers discover stays and experiences through people they trust."),
    qa("What’s coming next to VIPCIRCLE?", "Explore VIP Stay, VIP Lifestyle, and VIP Community. VIP Pass and VIP Score are coming soon."),
    qa("Where does VIPCIRCLE operate?", "VIPCIRCLE starts in Bali, Indonesia."),
    ...propertyQuestions,
  ] },
  { title: "Hotels & Villas", items: [
    fees, benefit,
    qa("How do I get started?", "Choose Become a Host and tell us about your property. Onboarding covers your listing, photos, rooms and commission terms."),
    experiences,
  ] },
  { title: "Creators", items: [
    qa("Does it cost anything to join?", "No. Sign up is free, with no fees and no commitments."),
    qa("How do I earn?", "Share eligible stays using your tracking links. A qualifying booking can earn you commission after the guest completes their stay."),
    qa("Can I see how my content performs?", "Tracked links show the clicks, referrals and bookings attributed to your content."),
    qa("Who can become a creator?", "Travel and lifestyle creators can register their interest. VIPCIRCLE reviews creators before matching them with property partners."),
  ] },
  { title: "Local Vendors", items: [
    qa("Who can join as a local vendor?", "Local businesses that serve travelers, such as massage therapists, private chefs, surf instructors and airport transfer services."),
    qa("How do vendors reach customers?", "Travelers discover local services and experiences while planning their stays with creators and property partners."),
  ] },
  { title: "Commissions & Payments", items: [
    commission,
    qa("How do creators get paid?", "Eligible stays earn commission once completed. Payout timing and method are set out in the creator agreement."),
    cancellations,
  ] },
];

export const worlds = [
  { name: "Community", icon: "community", text: "Where creators, travelers, and like-minded people connect.", href: "/vip-community" },
  { name: "Stay", icon: "stay", text: "Extraordinary places to stay and discover.", href: "/vip-stay" },
  { name: "Lifestyle", icon: "lifestyle", text: "A curated world of wellness, fitness, dining, and unique experiences.", href: "/vip-lifestyle" },
  { name: "Pass", icon: "pass", text: "Your gateway to exclusive experiences and privileges.", href: "/vip-pass", soon: true },
  { name: "Score", icon: "score", text: "Every experience brings you closer to your next privilege.", href: "/vip-score", soon: true },
];

export const circleWorlds = ["stay", "lifestyle", "community", "pass", "score"]
  .map((icon) => worlds.find((world) => world.icon === icon));

export const navigation = [
  { label: "Homepage", href: "/" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/about-us" },
  { label: "Our Circle", items: circleWorlds },
  { label: "FAQ", href: "/faq" },
];

export const vipStayRequirements = [
  ["Operate a stay in Bali", "Apply with a villa, hotel, or resort and a point of contact for your property."],
  ["Prepare your property details", "Have current photos, room or villa details, and a way for guests to book directly with you."],
  ["Agree on how referrals work", "Be open to working with travel creators and reviewing the booking, tracking, and commission terms together."],
];

export const vipStayProperties = [
  { name: "Villa Palem", photo: "villa-palem.webp", logo: "villa-palem-logo.webp", country: "ID", location: "Tabanan, Bali", bedrooms: "5", guests: "11" },
  { name: "Uluviu", photo: "uluviu.webp", logo: "uluviu-logo.webp", country: "ID", location: "Ungasan, Bali", bedrooms: "6", bathrooms: "7" },
  { name: "Nor Hood", photo: "nor-hood.webp", logo: "nor-hood-logo.webp" },
  { name: "Villa Bugis", photo: "villa-bugis-illustrative.webp", country: "ID", location: "Seminyak, Bali", presentationOnly: true },
];

export const vipStayFaqGroups = [{
  title: "VIP Stay",
  items: [
    qa("Who can apply to VIP Stay?", "Villa, hotel, and resort operators in Bali can apply. The VIPCIRCLE team reviews each application and gets in touch about next steps."),
    propertyQuestions[0],
    propertyQuestions[2],
    qa("How do guests book a VIP Stay?", "Choose a property on VIP Stay and send a booking request with your dates and guest count. The VIPCIRCLE team reviews the request and follows up by email about rates and availability."),
    qa("How do I apply with my property?", "Select “List your property” and share your property name, contact details, location, and property type. Add your booking website if you have one."),
  ],
}];

export const lifestyleWorkshopCategories = [
  ["Balinese Cooking Classes", "cooking", []],
  ["Artisan Workshops", "workshops", []],
];

export const lifestyleCategories = [
  ["Photography & Videography", "photography", ["Bali Photo Spot", "BaliLens", "Senjalight"]],
  ["Restaurants & Private Dining", "dining", ["myCHEF", "di Mare at Karma Kandara", "Gooseberry"]],
  ["Excursions", "excursions", ["Parahu", "Manta Snorkeling Penida", "Ubud Bali Rafting"]],
  ["Tours & Guides", "tours", ["Bali Golden Tour", "Explore Bali with Made", "BaliTours"]],
  ["Surf", "surf", ["Dreamland Surf School", "Froggy Surf School", "Uluwatu Surf School"]],
  ["Nightlife & Events", "nightlife", ["FINNS Beach Club", "Ulu Cliffhouse", "Savaya Bali"]],
  ["Spa & Massage", "spa", ["Rika Spa", "Laniakea Spa", "Spring Spa Uluwatu"]],
  ["Yoga", "yoga", ["BaliPrivateYoga", "Alchemy Yoga & Meditation Center", "Morning Light Yoga"]],
  ["Gyms", "fitness", ["Bambu Fitness", "360 Move Uluwatu", "Jaya Gym"]],
  ["Coworking", "coworking", ["BWORK Uluwatu", "The Space Bali", "Uluwatu Hub"]],
  ...lifestyleWorkshopCategories,
];

export const lifestyleRequirements = [
  ["Serve guests in Bali", "Offer a local experience or service and share where guests can find you."],
  ["Describe what guests can book", "Share your service, what’s included, and how guests can check availability."],
  ["Be ready to discuss referrals", "Tell us how you handle bookings so we can discuss how referrals would work for your business."],
];

export const lifestyleFaqGroups = [{
  title: "VIP Lifestyle",
  items: [
    qa("What can I find through VIP Lifestyle?", "Explore local vendors for private dining, surf lessons, spa treatments, guided tours, and more. Browse each category for its own directory and packages."),
    qa("How do I arrange an experience?", "Ask your host for help or check directly with the provider. Confirm availability, pricing, and what’s included before you book."),
    qa("Who can apply as a vendor?", "Bali businesses that serve visitors can apply, including chefs, instructors, guides, studios, and other local service providers."),
    qa("How can I apply as a vendor?", "Choose “Join as a vendor” and share your business name, contact details, location, and the service you offer."),
  ],
}];

export const communityCreators = [
  { id: "joose-the-nomad", name: "Joose the Nomad", specialty: "Digital nomad life & community", profileUrl: "https://www.youtube.com/@JooseTheNomad", instagramHandle: "joosethenomad" },
  { id: "aylin-koster", name: "Aylin Koster", specialty: "Bali travel & hospitality", profileUrl: "https://www.instagram.com/aylinkko/", youtubeHandle: "aylinkko" },
  { id: "siobhan-odea", name: "Siobhan O’Dea", specialty: "Travel photography & boutique stays", profileUrl: "https://www.instagram.com/agirlwhoblooms/" },
  { id: "laura-capel", name: "Laura Capel", specialty: "Bali itineraries & villa life", profileUrl: "https://www.instagram.com/laurastravl/" },
  { id: "susanne-bastings", name: "Susanne Bastings", specialty: "Travel storytelling & local experiences", profileUrl: "https://www.youtube.com/@gypsyinsneakers", instagramHandle: "gypsyinsneakers" },
];

export const communityEvents = [
  {
    id: "creator-mixer",
    name: "Creator Mixer",
    type: "Meetup",
    image: "creator-friends.webp",
    detailImage: "about-cabana.webp",
    description: "Over good coffee, Bali’s creators and local hosts share what they’re working on and find people to work with. Come with a story, a project in mind, or simply an afternoon to spare.",
    agenda: [
      ["Coffee and introductions", "Settle in over a coffee and meet the creators and hosts around the room."],
      ["Ideas in the works", "Share a project, a favourite location, or something you’d like to make in Bali."],
      ["Time to talk", "Stay for the conversations you want to continue."],
    ],
  },
  {
    id: "sunset-social",
    name: "Sunset Social",
    type: "Party",
    image: "lifestyle-club.webp",
    detailImage: "home-coast.webp",
    description: "An evening by the coast for creators, hosts, and friends of the Circle. Arrive while it’s still light, catch up over a drink, and stay as the music carries on after sunset.",
    agenda: [
      ["Arrive before sunset", "Find a spot by the water and meet the people joining for the evening."],
      ["Drinks at golden hour", "Catch the last light with a drink and something small to share."],
      ["Music after dark", "Stay for the evening set and a little more time together."],
    ],
  },
  {
    id: "the-creators-table",
    name: "The Creators’ Table",
    type: "Dinner",
    image: "host-dinner.webp",
    detailImage: "lifestyle-dining.webp",
    description: "One table for travel creators and the local hosts behind their favourite Bali stories. Dinner is served to share, with room between courses for the conversations that brought everyone there.",
    agenda: [
      ["A welcome drink", "Meet the people you’ll be sharing dinner with."],
      ["Dinner to share", "Take your seat and pass the dishes around the table."],
      ["A last conversation", "Linger over the final course and talk about what you might make together next."],
    ],
  },
];

export const communityRequirements = [
  ["Create travel or lifestyle content", "Tell us what you cover and how you share it with your audience."],
  ["Share a public creator profile", "Include a social link so we can see your published work and get to know your style."],
  ["Tell us what you’d like to build", "Share the stays, experiences, or collaborations you’d like to explore with the Circle."],
];

export const communityFaqGroups = [{
  title: "VIP Community",
  items: [
    qa("What is VIP Community?", "VIP Community connects creators, local hosts, and the people behind memorable stays and experiences in Bali."),
    qa("How can I join as a creator?", "Select “Join as a creator” and send your profile and contact details. The VIPCIRCLE team reviews creator applications."),
    qa("Can I RSVP for a gathering?", "Open a gathering to see the program, guest list, and registration options. Guest registration opens once the date and venue are confirmed."),
  ],
}];

export const joinApplicationLabels = {
  partner: "Join VIP Stay",
  creator: "Join VIP Influencer",
  vendor: "Join VIP Vendor",
};

export const interestOptions = {
  circle: { title: "Join the Circle" },
  stay: { title: "Join VIP Stay", description: "Register your interest in discovering places to stay with VIPCIRCLE." },
  creator: { title: "Join as a VIP Influencer", description: "Tell us how to reach you about joining VIPCIRCLE as a creator." },
  vendor: { title: "Join as a Vendor", description: "Tell us about the experiences or services your business offers." },
  partner: { title: "Become a Host", description: "Tell us a little about yourself and your property." },
};
