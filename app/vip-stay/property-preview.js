const photo = (file) => `/media/${file}.webp`;

const gallery = [
  { name: "Garden suite", photo: photo("property-preview-suite") },
  { name: "Garden pavilion", photo: photo("about-cabana") },
  { name: "Breakfast by the pool", photo: photo("breakfast") },
  { name: "Dining terrace", photo: photo("host-dinner") },
];

const amenities = [
  { name: "Breakfast terrace", note: "Example of a breakfast setup for villa guests.", photo: photo("breakfast"), illustrative: true },
  { name: "Open-air lounge", note: "Example of a shaded lounge for afternoons together.", photo: photo("about-cabana"), illustrative: true },
];

const sampleStartingRate = "IDR 2,800,000";

const units = [
  { name: "Five-bedroom estate", note: "Example full-estate package with private pool.", guests: "11", rate: "IDR 12,500,000", useCover: true },
  { name: "Garden king suite", note: "Example private suite with a king bed and garden views.", guests: "2", rate: sampleStartingRate, photo: photo("property-preview-suite") },
  { name: "Garden suite package", note: "Example two-suite option for friends or family.", guests: "4", rate: "IDR 5,200,000", photo: photo("property-preview-suite") },
];

const activities = [
  { name: "West coast surf lesson", note: "Example surf session for small groups.", rate: "IDR 650,000 / guest", photo: photo("lifestyle-surf"), coordinates: "-8.4945, 114.958" },
  { name: "Sunset beach picnic", note: "Example picnic setup on Bali’s west coast.", rate: "IDR 850,000 / setup", photo: photo("experience-sunset"), coordinates: "-8.451, 114.912" },
  { name: "Countryside tour", note: "Example private guided outing through West Bali.", rate: "IDR 1,200,000 / group", photo: photo("bali-origins"), coordinates: "-8.427, 114.947" },
  { name: "Poolside breakfast", note: "Example floating breakfast at the villa.", rate: "IDR 450,000 / tray", photo: photo("experience-breakfast") },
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

export function previewStartingRate(stay) {
  const preview = propertyPreview(stay);
  return stay.rateSource == null && preview?.units.length ? sampleStartingRate : "";
}
