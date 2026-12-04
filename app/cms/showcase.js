import { communityCreators, lifestyleCategories, vipStayProperties } from "../content";

export function hasShowcase(section) {
  return section === "vip-stay" || section === "vip-lifestyle" || section === "vip-community";
}

export function readShowcaseCards(section, stored = {}) {
  if (!hasShowcase(section)) return null;
  if (Array.isArray(stored.showcaseCards)) return stored.showcaseCards;
  if (section === "vip-community") return communityCreators.map((creator) => ({ ...creator, photo: "" }));

  const previousValue = (key, fallback) => typeof stored[key] === "string" ? stored[key] : fallback;
  if (section === "vip-stay") {
    return vipStayProperties.map(({ name, photo, logo }, index) => ({
      id: `property${index}`,
      name: previousValue(`property${index}Name`, name),
      photo: previousValue(`property${index}Photo`, `/media/${photo}`),
      logo: previousValue(`property${index}Logo`, `/media/${logo}`),
    }));
  }

  return lifestyleCategories.map(([name, key, vendors]) => ({
    id: key,
    name: previousValue(`${key}Title`, name),
    photo: previousValue(`${key}Photo`, `/media/lifestyle-${key}.webp`),
    vendors: previousValue(`${key}Vendors`, vendors.join("\n")),
  }));
}
