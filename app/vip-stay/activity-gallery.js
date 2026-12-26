const galleryCategories = new Set([
  "photography", "dining", "nightlife", "excursions", "tours", "surf",
  "spa", "yoga", "fitness", "coworking", "cooking", "workshops",
]);

export function activityGallery(activity, packages) {
  if (activity.vendor) {
    const photos = activity.gallery?.length ? activity.gallery : lifestylePackageGallery(activity.category, 0).photos;
    return { photos, illustrative: false };
  }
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

export function lifestylePackageGallery(category, packageIndex, vendorPhotos = []) {
  const originals = [...new Set(vendorPhotos.filter(Boolean))];
  const folder = galleryCategories.has(category) ? category : "experience";
  const examples = Array.from({ length: 6 }, (_, index) => {
    const frame = (index + Math.max(packageIndex, 0) * 2) % 6 + 1;
    return `/media/lifestyle-package-galleries/${folder}-${frame}.webp`;
  });
  return {
    photos: [...originals, ...examples].slice(0, 6),
    illustrative: originals.length === 0 ? true : originals.length < 6 && "Includes illustrative images",
  };
}
