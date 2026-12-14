const galleryCategories = new Set([
  "photography", "dining", "nightlife", "excursions", "tours", "surf",
  "spa", "yoga", "fitness", "coworking", "cooking", "workshops",
]);

export function activityGallery(activity, packages) {
  if (galleryCategories.has(activity.category)) {
    return {
      photos: Array.from({ length: 6 }, (_, index) => `/media/activity-galleries/${activity.category}-${index + 1}.webp`),
      illustrative: true,
    };
  }
  return {
    photos: [...new Set([activity.photo, ...packages.map(({ image }) => image)].filter(Boolean))],
    illustrative: Boolean(activity.illustrativePhoto),
  };
}
