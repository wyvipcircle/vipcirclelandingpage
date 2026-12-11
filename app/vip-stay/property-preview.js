const photo = (file) => `/media/${file}.webp`;

const gallery = [
  { name: "Garden suite", photo: photo("property-preview-suite") },
  { name: "Garden pavilion", photo: photo("about-cabana") },
  { name: "Breakfast by the pool", photo: photo("breakfast") },
  { name: "Dining terrace", photo: photo("host-dinner") },
];

const amenities = [
  "Breakfast terrace", "Open-air lounge", "High-speed Wi-Fi", "Air conditioning",
  "King bedrooms", "Outdoor shower", "Fitness studio", "Sunset views",
  "Airport transfers", "On-site parking", "Daily housekeeping", "Laundry service",
  "In-room safe", "Coffee station",
].map((name) => ({ name, illustrative: true }));

const gardenSuiteRate = "IDR 2,800,000";

const units = [
  { name: "Five-bedroom estate", note: "Private pool and space for the whole group.", guests: "11", rate: "IDR 12,500,000", useCover: true },
  { name: "Garden king suite", note: "King bed with garden views.", guests: "2", rate: gardenSuiteRate, photo: photo("property-preview-suite") },
  { name: "Garden suite package", note: "Two suites for friends or family.", guests: "4", rate: "IDR 5,200,000", photo: photo("property-preview-suite") },
];

const activities = [
  { category: "surf", name: "West coast surf lesson", note: "Guided surf session for small groups.", rate: "IDR 650,000 / guest", photo: photo("lifestyle-surf"), coordinates: "-8.4945, 114.958" },
  { category: "excursions", name: "Sunset beach picnic", note: "A picnic setup on Bali’s west coast.", rate: "IDR 850,000 / setup", photo: photo("experience-sunset"), coordinates: "-8.451, 114.912" },
  { category: "tours", name: "Countryside tour", note: "Private guided outing through West Bali.", rate: "IDR 1,200,000 / group", photo: photo("bali-origins"), coordinates: "-8.427, 114.947" },
  { category: "dining", name: "Poolside breakfast", note: "Floating breakfast at the villa.", rate: "IDR 450,000 / tray", photo: photo("experience-breakfast") },
];

export function propertyPreview(stay) {
  if (stay.name.trim().toLowerCase() !== "villa palem") return null;
  const { trip } = stay;
  const withSamples = (items, kind) => items.map((item, index) => ({
    ...item,
    id: `preview-${kind}-${index}`,
    preview: true,
    photo: item.useCover ? stay.photo : item.photo,
  }));

  const preview = {
    gallery: Array.isArray(trip?.gallery) ? [] : gallery,
    amenities: Array.isArray(trip?.amenities) ? [] : amenities,
    units: Array.isArray(trip?.units) ? [] : withSamples(units, "unit"),
    activities: Array.isArray(trip?.activities) ? [] : withSamples(activities, "activity"),
  };
  return Object.values(preview).some((items) => items.length > 0) ? preview : null;
}
