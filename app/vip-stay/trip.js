import { displayRate, isWholeVilla, startingStayRate, withActivityDisplayRate } from "./pricing";

export const MAX_ADD_ON_QUANTITY = 20;

export const tripGroups = [
  { key: "gallery", label: "Gallery photos", slots: 5, photo: true, fields: [["name", "Photo description", 100]] },
  { key: "amenities", label: "What you get", slots: 4, photo: true, fields: [["name", "Amenity name", 60], ["note", "Description", 140]] },
  { key: "units", label: "Accommodation options", slots: 4, photo: true, fields: [
    ["name", "Villa, room or bed name", 48], ["note", "Room or bedding details", 140],
    ["guests", "Maximum guests", 3], ["rate", "Manual nightly rate with currency", 32],
  ] },
  { key: "activities", label: "VIP Lifestyle add-ons", slots: 6, photo: true, fields: [
    ["name", "Activity name", 48], ["note", "Description or meeting point", 140], ["rate", "Rate with currency and unit", 32],
    ["coordinates", "Map pin (latitude, longitude)", 40],
  ] },
];

const pool = { name: "Swimming pool", note: "An outdoor pool at the property." };
const spa = { name: "Wellness", note: "Ask about treatments and wellness facilities.", photo: "/media/lifestyle-spa.webp", illustrative: true };
const dining = { category: "dining", name: "Private dining", note: "Ask us to arrange a meal at the villa.", photo: "/media/lifestyle-dining.webp" };
const massage = { category: "spa", name: "Spa treatment", note: "Request a treatment during your stay.", photo: "/media/lifestyle-spa.webp" };

const examples = {
  "villa palem": {
    description: "A private estate in West Bali, surrounded by palms and gardens in Tabanan. The villa has an outdoor pool and spaces for groups to gather.",
    coordinates: "-8.460699, 114.918998",
    amenities: [pool, spa],
    activities: [dining, massage],
  },
  uluviu: {
    description: "A six-bedroom villa in the hills of Ungasan on Bali’s Bukit Peninsula. The pool and outdoor spaces are a base for exploring the southern coast.",
    coordinates: "-8.8109, 115.1606",
    approximate: true,
    amenities: [pool, spa],
    activities: [
      { category: "nightlife", name: "Beach club day", note: "Request beach club access near Melasti Beach.", photo: "/media/lifestyle-club.webp", coordinates: "-8.848275, 115.159772" },
      { category: "surf", name: "Surf lesson", note: "Request a guided session in the Dreamland Beach area.", photo: "/media/lifestyle-surf.webp", coordinates: "-8.7994, 115.1179" },
      massage,
      dining,
    ],
  },
  "villa bugis": {
    description: "A collection of private pool villas in central Seminyak, with several villa layouts across the neighbourhood.",
    amenities: [{ ...pool, name: "Private pool" }],
    activities: [dining, massage],
  },
};

export function mapPoint(value) {
  if (!value || !/^\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*$/.test(value)) return null;
  const [latitude, longitude] = value.split(",").map(Number);
  return Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180 ? [latitude, longitude] : null;
}

export function stayTrip(stay) {
  const preset = examples[stay.name.trim().toLowerCase()];
  return {
    ...preset,
    ...stay.trip,
    gallery: stay.trip?.gallery ?? [],
    amenities: stay.trip?.amenities ?? preset?.amenities ?? [],
    units: stay.trip?.units ?? [],
    activities: stay.trip?.activities ?? preset?.activities ?? [],
  };
}

export function tripOptions(stay, trip = stayTrip(stay)) {
  const entries = (group) => trip[group].flatMap((item, index) => item?.name ? [{ ...item, id: `${group}-${index}` }] : []);
  const wholeProperty = isWholeVilla(stay);
  const units = wholeProperty ? [] : entries("units").map((unit) => ({ ...unit, rate: displayRate(unit.rate) }));
  return {
    units: units.length && stay.rateSource !== "pms" ? units : [{
      id: "stay", name: wholeProperty ? "Private villa" : `${stay.type} stay`, note: stay.bedrooms ? `${stay.bedrooms} ${stay.bedrooms === "1" ? "bedroom" : "bedrooms"}` : "",
      guests: stay.guests, rate: startingStayRate(stay), preview: stay.presentationOnly, presentationRate: stay.rateSource !== "pms" && !displayRate(stay.rate),
    }],
    wholeProperty,
    activities: entries("activities").map(withActivityDisplayRate),
  };
}
