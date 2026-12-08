import { communityCreators, lifestyleCategories, vipStayProperties } from "../content";
import { withCreatorHandles } from "../creator-socials";

export function hasShowcase(section) {
  return section === "vip-stay" || section === "vip-lifestyle" || section === "vip-community";
}

export function readShowcaseCards(section, stored = {}) {
  if (!hasShowcase(section)) return null;
  if (section === "vip-community") {
    const defaults = communityCreators.map((creator) => withCreatorHandles({ ...creator, photo: `/media/creators/${creator.id}.webp` }));
    if (!Array.isArray(stored.showcaseCards)) return defaults;
    return stored.showcaseCards.map((card) => {
      const original = defaults.find(({ id }) => id === card.id);
      const sameProfile = original && original.name === card.name && original.profileUrl === card.profileUrl;
      const photo = card.photo === "" && original ? original.photo : card.photo;
      return withCreatorHandles({ ...card, photo }, sameProfile ? original : undefined);
    });
  }
  if (Array.isArray(stored.showcaseCards)) return stored.showcaseCards;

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
