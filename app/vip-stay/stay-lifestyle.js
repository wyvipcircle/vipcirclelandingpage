import { getContent } from "../cms/store";
import { stayExtras } from "./stay-extras";
import { lifestyleCategoryData } from "../vip-lifestyle/category-data";

export async function stayLifestyleActivities(propertyActivities) {
  const { showcaseCards } = await getContent("vip-lifestyle");
  const remaining = new Set(propertyActivities);
  const activities = [];
  for (const category of showcaseCards) {
    const local = propertyActivities.filter((item) => item.category === category.id ||
      (!item.category && item.photo && item.photo === category.photo));
    if (local.length) {
      for (const item of local) {
        if (!remaining.delete(item)) continue;
        activities.push({ ...item, category: category.id, categoryName: category.name });
      }
      continue;
    }
    const { packages, sample } = lifestyleCategoryData(category);
    if (!packages.length) continue;
    activities.push({
      id: `${sample ? "preview-activity" : "activities"}-category-${category.id}`,
      category: category.id, categoryName: category.name, name: category.name, photo: category.photo,
      preview: sample, rate: packages[0].rate,
      packages: packages.map(({ id, name, includes, rate, provider, image }) => ({
        id, name: provider ? `${name} · ${provider}` : name, provider, includes, rate, image,
      })),
    });
  }
  return [...activities, ...remaining, ...stayExtras];
}
