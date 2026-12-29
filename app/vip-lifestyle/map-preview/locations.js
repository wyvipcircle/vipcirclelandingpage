import { createHash } from "node:crypto";
import { baliPin } from "../../vip-stay/map-locations";

const areas = [
  ["Ubud", -8.513, 115.264], ["Canggu", -8.642, 115.141], ["Sanur", -8.685, 115.258],
  ["Uluwatu", -8.813, 115.111], ["Seminyak", -8.684, 115.165], ["Nusa Dua", -8.800, 115.229],
  ["Tabanan", -8.539, 115.124], ["Sidemen", -8.468, 115.439], ["Kintamani", -8.270, 115.324],
  ["Lovina", -8.165, 115.031], ["Candidasa", -8.500, 115.571], ["Amed", -8.334, 115.655],
];

export function vendorMapLocation(vendor, savedPins) {
  const id = vendor.vendorId;
  const verified = vendor.mapMode === "fixed" && baliPin(vendor.coordinates ?? [vendor.latitude,vendor.longitude]);
  if (verified) return {id,name:vendor.name,location:vendor.location,position:verified};

  const saved = savedPins?.[id];
  const recorded = baliPin(saved?.coordinates);
  const hash = createHash("sha256").update(id).digest();
  const [area,lat,lng] = areas.find(([name]) => vendor.location?.toLowerCase().includes(name.toLowerCase()))
    || areas[hash[0] % areas.length];
  const position = recorded || [
    lat + (hash[1] / 255 - 0.5) * 0.06,
    lng + (hash[2] / 255 - 0.5) * 0.06,
  ];
  return {id,name:vendor.name,location:recorded ? saved.area : area,position,preview:true,
    featured: Boolean(recorded && saved.featured)};
}

export function vendorPreviewLocations(categories, savedPins) {
  const locations = new Map();
  for (const category of categories) {
    for (const vendor of category.managedProviders || []) {
      const id = vendor.vendorId;
      if (!id || locations.has(id)) continue;
      locations.set(id,vendorMapLocation(vendor,savedPins));
    }
  }
  return [...locations.values()].sort((a,b)=>a.name.localeCompare(b.name));
}
