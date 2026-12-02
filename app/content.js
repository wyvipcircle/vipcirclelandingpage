export const navigation = [
  { label: "Homepage", href: "/" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "About Us", href: "/about-us" },
  { label: "Experiences", href: "/#experiences" },
  { label: "FAQ", href: "/faq" },
];

export const partners = [
  { name: "Panorama Landscape Hotel Tahko", image: "panorama.webp", width: 230 },
  { name: "V8 Hotel Motorworld Region Stuttgart", image: "v8-hotel.webp", width: 163 },
  { name: "Regatta Spa Hotel", image: "regatta.webp", width: 121 },
  { name: "RUNO", image: "runo.webp", width: 145 },
];

export const showcase = [
  { title: "Spa day", image: "spa-day.webp", description: "Spa treatments in an open-air pavilion overlooking the ocean" },
  { title: "Villa tour", image: "villa-tour.webp", description: "A creator by the entrance to a tropical villa" },
  { title: "Poolside morning", image: "poolside-morning.webp", description: "Two guests at a bright white villa with a curved pool" },
  { title: "Breakfast", image: "breakfast.webp", description: "A guest in a tiled pool with a floating breakfast" },
  { title: "Sunset", image: "sunset.webp", description: "A mountain and clouds seen from a lookout at sunset" },
];

const qa = (question, answer) => ({ question, answer });

const fees = qa("Are there any upfront or monthly fees?", "No. VIPCIRCLE does not charge registration, setup, or monthly subscription fees.");
const benefit = qa("How does my property benefit?", "Creators introduce your property to new audiences. Tracked referrals help you see which creator content leads to bookings.");
const commission = qa("When does my property pay commission?", "Only when a guest actually stays. You never pay commission on clicks or inquiries alone.");
const experiences = qa("What experiences can we offer guests?", "Examples include beach club access, spa days, private dining, surf lessons and airport transfers. Availability varies by destination and provider.");
const cancellations = qa("How are cancellations and commission payments handled?", "Commission is tied to completed stays. Your partnership terms explain how cancellations, changes and payout timing are handled.");

export const questions = [fees, benefit, commission, experiences, cancellations];

export const faqGroups = [
  { title: "General", items: [
    qa("What is VIPCIRCLE?", "VIPCIRCLE is a circle for creators, villa hosts and local vendors. We connect influential creators, exceptional properties and local experiences in one seamless booking and commission ecosystem. Born in Bali, managed by a U.S. company."),
    qa("How does it work?", "Properties list their stays, creators share them using tracked links, and travelers discover stays and experiences through people they trust."),
    qa("What’s coming next to VIPCIRCLE?", "VIPCIRCLE starts with VIP Stay and VIP Lifestyle. VIP Community, VIP Pass and VIP Score are coming soon."),
    qa("Where does VIPCIRCLE operate?", "VIPCIRCLE starts in Bali, Indonesia."),
  ] },
  { title: "Hotels & Villas", items: [
    fees, benefit,
    qa("How do I get started?", "Choose Become a Partner and tell us about your property. Onboarding covers your listing, photos, rooms and commission terms."),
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
  { name: "Community", icon: "community", text: "Where creators, travelers, and like-minded people connect.", soon: true },
  { name: "Stay", icon: "stay", text: "Extraordinary places to stay and discover.", href: "/#for-properties" },
  { name: "Lifestyle", icon: "lifestyle", text: "A curated world of wellness, fitness, dining, and unique experiences.", href: "/#experiences" },
  { name: "Pass", icon: "pass", text: "Your gateway to exclusive experiences and privileges.", soon: true },
  { name: "Score", icon: "score", text: "Every experience brings you closer to your next privilege.", soon: true },
];

export const interestOptions = {
  circle: { title: "Join the Circle", description: "Register your interest in the VIPCIRCLE community." },
  stay: { title: "Join VIP Stay", description: "Register your interest in discovering places to stay with VIPCIRCLE." },
  creator: { title: "Join as a Creator", description: "Tell us how to reach you about joining VIPCIRCLE as a creator." },
  partner: { title: "Become a Partner", description: "Tell us a little about yourself and your property." },
};
