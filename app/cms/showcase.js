import { communityCreators, lifestyleCategories, lifestyleWorkshopCategories, vipStayProperties } from "../content";
import { lifestyleEditorial } from "../vip-lifestyle/categories";
import { showcaseVillas } from "../vip-stay/showcase-villas";
import { withCreatorHandles } from "../creator-socials";

export function hasShowcase(section) {
  return section === "vip-stay" || section === "vip-lifestyle" || section === "vip-community" || section === "community-gallery" || section === "stay-destinations";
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
  if (section === "vip-stay") {
    const withStayDetails = (card) => {
      const original = vipStayProperties.find(({ name }) => name.toLowerCase() === card.name?.trim().toLowerCase());
      const details = original ? { country: original.country, location: original.location, bedrooms: original.bedrooms, bathrooms: original.bathrooms, guests: original.guests } : {};
      return { ...details, ...card };
    };
    if (Array.isArray(stored.showcaseCards)) {
      const cards = stored.showcaseCards.map(withStayDetails);
      if (stored.stayShowcaseVillasSeeded) return cards;
      const names = new Set(cards.map(({ name }) => name?.trim().toLowerCase()));
      const ids = new Set(cards.map(({ id }) => id));
      return [...cards, ...showcaseVillas.filter(({ id, name }) => !ids.has(id) && !names.has(name.toLowerCase()))];
    }
    const previousValue = (key, fallback) => typeof stored[key] === "string" ? stored[key] : fallback;
    const defaults = vipStayProperties.map(({ name, photo, logo, presentationOnly }, index) => withStayDetails({
      id: `property${index}`,
      name: previousValue(`property${index}Name`, name),
      photo: previousValue(`property${index}Photo`, `/media/${photo}`),
      logo: previousValue(`property${index}Logo`, logo ? `/media/${logo}` : ""),
      ...(presentationOnly && { presentationOnly }),
    }));
    return [...defaults, ...showcaseVillas];
  }
  if (section === "vip-lifestyle") {
    const originalTitles = new Map(lifestyleCategories.map(([name, id]) => [id, name]));
    const legacy = (key, fallback) => typeof stored[key] === "string" ? stored[key] : fallback;
    const seedCategory = ([name, id, vendors]) => ({
      id,
      name: legacy(`${id}Title`, name),
      photo: legacy(`${id}Photo`, `/media/lifestyle-${id}.webp`),
      vendors: legacy(`${id}Vendors`, vendors.join("\n")),
    });
    const cards = Array.isArray(stored.showcaseCards) ? [...stored.showcaseCards] : lifestyleCategories.map(seedCategory);
    if (!stored.lifestyleWorkshopsSeeded) {
      // Add newly launched categories to older catalogs without overwriting edited cards.
      const missingWorkshops = lifestyleWorkshopCategories.filter(([, id]) => !cards.some((card) => card.id === id));
      cards.push(...missingWorkshops.map(seedCategory));
    }
    return cards.map((card) => {
      const editorial = Object.hasOwn(lifestyleEditorial, card.id) ? lifestyleEditorial[card.id] : null;
      return {
        ...card,
        name: editorial && card.description === undefined && card.name === originalTitles.get(card.id) ? editorial.title : card.name,
        description: card.description ?? editorial?.description ?? "",
        packages: Array.isArray(card.packages) ? card.packages : [],
      };
    });
  }
  if (Array.isArray(stored.showcaseCards)) return stored.showcaseCards;

  if (section === "stay-destinations") {
    return [
      ["ID", "Indonesia", "villa-palem.webp"],
      ["MY", "Malaysia", "destinations/malaysia.webp"],
      ["TH", "Thailand", "destinations/thailand.webp"],
      ["VN", "Vietnam", "destinations/vietnam.webp"],
      ["PH", "Philippines", "destinations/philippines.webp"],
    ].map(([country, name, image]) => ({ id: country.toLowerCase(), country, name, photo: `/media/${image}` }));
  }

  if (section === "community-gallery") {
    return [
      ["creator-friends.webp", "A group of friends taking a photo together in Bali"],
      ["villa-palem.webp", "A villa pool surrounded by coconut palms"],
      ["host-dinner.webp", "Guests gathered around a table for dinner"],
      ["surf-bali.webp", "A surfer riding a wave in Bali"],
      ["lifestyle-club.webp", "Friends sharing a meal at a Bali beach club"],
      ["about-cabana.webp", "Friends spending the afternoon in a cabana"],
    ].map(([file, name]) => ({ id: file, name, photo: `/media/${file}` }));
  }

  return [];
}
