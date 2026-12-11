import { mapPoint } from "../vip-stay/trip";

export function providerLocations(value = "") {
  return value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const [name, coordinates, extra] = line.split("|").map((part) => part.trim());
    const position = mapPoint(coordinates);
    return name && name.length <= 100 && position && extra === undefined ? { name, position } : null;
  });
}
