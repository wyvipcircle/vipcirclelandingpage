const villaProfiles = [
  ["asvara-villa-keiki", "Asvara Villa Keiki", 3, 3, 360, 3950000, "A private pool villa with open living spaces for quiet mornings and unhurried afternoons."],
  ["the-young-villas", "The Young Villas", 4, 4, 480, 5400000, "A contemporary villa with room to gather indoors and spend the afternoon by the pool."],
  ["balitecture", "Balitecture", 4, 5, 610, 6800000, "Modern tropical architecture frames a garden courtyard and pool, with living areas that open onto the terrace."],
  ["gravity-bali", "Gravity Bali", 3, 3, 430, 5250000, "An open-air hillside retreat with a pool terrace looking out toward the coast."],
  ["marques-villa", "Marques Villa", 5, 5, 740, 7900000, "A poolside pavilion and generous living areas make this villa well suited to groups."],
  ["peppers", "Peppers", 4, 4, 520, 5900000, "Garden pathways connect the living pavilions around a central pool and shaded terrace."],
  ["the-luxury-signature", "The Luxury Signature", 5, 6, 890, 8900000, "A double-height lounge with warm timber finishes opens onto tropical greenery, with generous space for groups."],
];

export const showcaseVillas = villaProfiles.map(([id, name, bedrooms, bathrooms, area, nightlyRate, description]) => ({
  id, name, bedrooms: String(bedrooms), bathrooms: String(bathrooms), area: String(area),
  guests: String(bedrooms * 2), country: "ID", location: "Bali, Indonesia",
  photo: `/media/stays/${id}.webp`, logo: "", rate: `IDR ${nightlyRate.toLocaleString("en-US")}`,
  presentationOnly: true,
  trip: {
    description,
    amenities: [{ name: "Private pool" }, { name: "Open-air lounge" }, { name: "Wi-Fi" }],
  },
}));
