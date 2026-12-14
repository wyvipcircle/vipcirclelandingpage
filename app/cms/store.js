import { stayRateSources } from "../vip-stay/pricing";
import { randomUUID } from "node:crypto";
import { cache } from "react";
import { creatorPlatforms, normalizeCreatorHandle } from "../creator-socials";
import { applyManagedCreators, applyManagedStays, loadManagedCatalog } from "./managed-catalog";
import { dbConfigured, getDatabase } from "./db";
import { defaultValues, homepageHeroPhotos, sectionFields } from "./fields";
import { hasShowcase, readShowcaseCards } from "./showcase";
import { countryName, stayFields } from "../vip-stay/listings";
import { mapPoint, stayTrip, tripGroups } from "../vip-stay/trip";
import { httpsUrl } from "../r/stay-data";
import { providerLocations } from "../vip-lifestyle/provider-locations";
import { lifestylePackageFields, maxLifestylePackages } from "../vip-lifestyle/categories";
import { emailAddress } from "./auth";

const maxFile = 4 * 1024 * 1024;
const maxVideo = 6 * 1024 * 1024;
const maxBatch = 8 * 1024 * 1024;
const maxEncodedFile = 2 * 1024 * 1024;
const standardImageSize = { width: 1920, height: 1600, quality: 86 };
const heroImageSizes = [
  { width: 3840, height: 3200, quality: 90 },
  { width: 2560, height: 2400, quality: 86 },
  standardImageSize,
];
const permittedFormats = new Set(["jpeg", "png", "webp", "avif", "heif"]);
const mediaId = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

export class CmsInputError extends Error {}

const usReference = /\b(?:U\.S(?:\.A)?\.?(?![a-z])|US(?:A)?\b|[Uu]nited [Ss]tates\b|[Aa]merican\b)/;

const previousOnboardingButtons = {
  onboarding0Button: "Start Getting Bookings",
  onboarding1Button: "Start Earning Today",
  onboarding2Button: "Join as a Vendor",
};

function useUpdatedBrandCopy(section, key, value) {
  if (section === "home" && Object.hasOwn(previousOnboardingButtons, key) &&
      value === previousOnboardingButtons[key]) return true;
  if (section === "footer" && key === "description" &&
      (value === "A VIP Circle for creators, villa hosts, and vendors." || value === "A VIP Circle for creators, villa hosts, and vendors. Born in Bali.")) return true;

  // Older CMS entries may still contain the company location previously used in the public copy.
  return ((section === "about" && !/Image$/.test(key)) ||
    (section === "footer" && key === "description") ||
    (section === "faq" && key === "q0item0Body0")) && usReference.test(value);
}

function decodeRow(section, row) {
  const values = defaultValues(section);
  const stored = row ? JSON.parse(row.body) : {};

  for (const key of Object.keys(values)) {
    const value = stored[key];
    if (Object.hasOwn(stored, key) && typeof value === typeof values[key] &&
      !useUpdatedBrandCopy(section, key, value)) values[key] = value;
  }
  if (section === "home" && stored.heroVideoUrl && !values.heroImage) values.heroImage = homepageHeroPhotos.heroImage.value;

  return { values, cards: readShowcaseCards(section, stored), revision: row?.revision ?? 0 };
}

export async function readSection(section) {
  if (!dbConfigured()) return decodeRow(section);
  const db = await getDatabase();
  const [[row]] = await db.execute("SELECT body, revision FROM vip_cms_content WHERE section = ?", [section]);
  return decodeRow(section, row);
}

export const getContent = cache(async (section) => {
  let content;
  try {
    content = await readSection(section);
  } catch (error) {
    console.error("VIPCIRCLE CMS could not read the published section", section, error.code || error.name);
    content = decodeRow(section);
  }
  if (content.cards === null) return content.values;
  let showcaseCards = content.cards;
  if (["vip-stay", "vip-lifestyle", "vip-community"].includes(section)) {
    const catalog = await loadManagedCatalog();
    if (section === "vip-stay") showcaseCards = applyManagedStays(content.cards, catalog?.properties);
    if (section === "vip-community") showcaseCards = await applyManagedCreators(content.cards, catalog?.creators);
    if (section === "vip-lifestyle") showcaseCards = content.cards.map((card) => ({
      ...card, managedProviders: catalog?.providers?.[card.id],
    }));
  }
  return { ...content.values, showcaseCards };
});

async function makeWebp(file, label, hero = false) {
  try {
    const { default: sharp } = await import("sharp");
    const photo = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 30_000_000 });
    const metadata = await photo.metadata();
    if (!permittedFormats.has(metadata.format)) throw new Error("Unsupported image format");
    for (const { width, height, quality } of hero ? heroImageSizes : [standardImageSize]) {
      const body = await photo.clone().rotate().resize({ width, height, fit: "inside", withoutEnlargement: true })
        .webp({ quality }).toBuffer();
      if (body.length <= maxEncodedFile) return body;
    }
  } catch {
    throw new CmsInputError(`${label}: use a valid JPG, PNG, WebP, or AVIF image under 4 MB.`);
  }
  throw new CmsInputError(`${label}: this image is too large after conversion. Choose a smaller image.`);
}

async function writeMedia(connection, body) {
  const id = randomUUID();
  await connection.execute("INSERT INTO vip_cms_media (id, body) VALUES (?, ?)", [id, body]);
  return `/cms-media/${id}`;
}

async function readVideoUpload(file, label) {
  if (!file || typeof file === "string" || !file.size) return null;
  if (file.size > maxVideo) throw new CmsInputError(`${label}: choose a video up to 6 MB.`);
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!/\.mp4$/i.test(file.name) || bytes.length < 16 || bytes.toString("ascii", 4, 8) !== "ftyp") {
    throw new CmsInputError(`${label}: choose a valid MP4 video.`);
  }
  return bytes;
}

async function writeVideo(connection, body) {
  const id = randomUUID();
  await connection.execute("INSERT INTO vip_cms_videos (id, body) VALUES (?, ?)", [id, body]);
  return `/cms-video/${id}`;
}

function formRevision(form) {
  const revision = form.get("revision");
  if (typeof revision !== "string" || !/^\d{1,10}$/.test(revision)) {
    throw new CmsInputError("Refresh the editor and try again.");
  }
  return Number(revision);
}

async function writeSection(section, revision, account, edit) {
  const db = await getDatabase();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(`
      INSERT INTO vip_cms_content (section, body, revision, updated_by) VALUES (?, '{}', 0, ?)
      ON DUPLICATE KEY UPDATE section = section
    `, [section, account.email]);
    const [[row]] = await connection.execute("SELECT body, revision FROM vip_cms_content WHERE section = ? FOR UPDATE", [section]);
    if (row.revision !== revision) {
      throw new CmsInputError("Someone published this section after you opened it. Copy any unsaved changes, then refresh the editor.");
    }

    const content = decodeRow(section, row);
    await edit(content, connection);
    const fields = sectionFields(section);
    const overrides = Object.fromEntries(Object.entries(content.values).filter(([key, value]) => value !== fields[key].value));
    if (content.cards !== null) overrides.showcaseCards = content.cards;
    if (section === "vip-lifestyle") overrides.lifestyleWorkshopsSeeded = true;
    if (section === "vip-stay") overrides.stayShowcaseVillasSeeded = true;
    await connection.execute(
      "UPDATE vip_cms_content SET body = ?, revision = revision + 1, updated_by = ? WHERE section = ?",
      [JSON.stringify(overrides), account.email, section],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function publishSection(section, form, account) {
  const fields = sectionFields(section);
  if (!fields) throw new CmsInputError("Refresh the editor and try again.");
  const revision = formRevision(form);

  const values = {};
  const uploads = [];
  let totalSize = 0;
  for (const [key, { kind, label, hero, optional }] of Object.entries(fields)) {
    if (kind === "image" || kind === "video") {
      const file = form.get(key);
      if (!file || typeof file === "string" || file.size === 0) continue;
      totalSize += file.size;
      if (kind === "image" && file.size > maxFile) {
        throw new CmsInputError(`${label}: choose an image up to 4 MB.`);
      }
      if (totalSize > maxBatch) throw new CmsInputError("Upload up to 8 MB per save. Publish large files separately.");
      uploads.push({ key, file, label, kind, hero });
      continue;
    }

    if (kind === "boolean") {
      values[key] = form.get(key) === "on";
      continue;
    }

    const value = form.get(key);
    if (optional && value === null) continue;
    const limit = kind === "long" ? 4000 : kind === "url" ? 500 : 240;
    if (typeof value !== "string" || (!optional && !value.trim()) || value.trim().length > limit) {
      throw new CmsInputError(`${label}: enter between 1 and ${limit} characters.`);
    }

    values[key] = value.trim();
    if (kind === "email" && !emailAddress(values[key])) throw new CmsInputError("Enter a valid contact email.");
    if (kind === "url" && values[key]) {
      values[key] = httpsUrl(values[key]);
      if (!values[key] || values[key].length > limit) throw new CmsInputError(`${label}: enter a valid HTTPS link.`);
    }
  }

  const media = [];
  for (const { key, file, label, kind, hero } of uploads) {
    const body = kind === "video" ? await readVideoUpload(file, label) : await makeWebp(file, label, hero);
    media.push({ key, body, kind });
  }

  await writeSection(section, revision, account, async ({ values: published }, connection) => {
    Object.assign(published, values);
    for (const [key, field] of Object.entries(fields)) {
      if (field.kind === "image" && form.get(`${key}-restore`) === "on") published[key] = field.value;
      if ((field.kind === "video" || field.removable) && form.get(`${key}-remove`) === "on") published[key] = "";
    }
    for (const { key, body, kind } of media) {
      published[key] = kind === "video" ? await writeVideo(connection, body) : await writeMedia(connection, body);
    }
  });
}

async function readCardUpload(form, key, label) {
  const file = form.get(key);
  if (!file || typeof file === "string" || !file.size) return null;
  if (file.size > maxFile) throw new CmsInputError(`${label}: choose an image up to 4 MB.`);
  return makeWebp(file, label);
}

function tripText(form, key, max) {
  const value = form.get(key);
  if (typeof value !== "string" || value.trim().length > max) {
    throw new CmsInputError("Check the property detail fields and their length limits.");
  }
  return value.trim();
}

async function readTripEdits(form) {
  const coordinates = tripText(form, "trip-coordinates", 40);
  if (coordinates && !mapPoint(coordinates)) throw new CmsInputError("Enter a valid latitude and longitude for the property.");
  const edits = { coordinates, description: tripText(form, "trip-description", 1600) };
  let uploadBytes = (form.get("photo")?.size ?? 0) + (form.get("logo")?.size ?? 0);

  for (const { key, label, slots, fields } of tripGroups) {
    edits[key] = [];
    for (let index = 0; index < slots; index++) {
      const prefix = `trip-${key}-${index}`;
      if (form.get(`${prefix}-remove`) === "on") {
        edits[key].push(null);
        continue;
      }
      const item = Object.fromEntries(fields.map(([field, , max]) => [field, tripText(form, `${prefix}-${field}`, max)]));
      if (item.coordinates && !mapPoint(item.coordinates)) throw new CmsInputError("Enter a valid latitude and longitude for the activity.");
      if (item.guests && !/^[1-9][0-9]*$/.test(item.guests)) throw new CmsInputError("Enter a positive whole number for maximum guests.");
      const photoKey = `${prefix}-photo`;
      uploadBytes += form.get(photoKey)?.size ?? 0;
      if (uploadBytes > maxBatch) throw new CmsInputError("Upload up to 8 MB per save. Publish large files separately.");
      if (key !== "gallery" && !item.name && (Object.values(item).some(Boolean) || form.get(photoKey)?.size)) {
        throw new CmsInputError(`Enter a name for each filled slot under ${label}.`);
      }
      const photo = await readCardUpload(form, photoKey, label);
      edits[key].push({ ...item, photo });
    }
  }
  return edits;
}

async function writeTrip(edits, previous, connection) {
  const { description, coordinates } = edits;
  const trip = { description, coordinates };
  if (coordinates && coordinates === previous?.coordinates && previous.approximate) trip.approximate = true;
  for (const { key } of tripGroups) {
    trip[key] = [];
    for (const [index, edit] of edits[key].entries()) {
      const original = previous?.[key]?.[index];
      if (!edit || (key !== "gallery" && !edit.name)) {
        trip[key].push(null);
        continue;
      }
      const { photo, ...details } = edit;
      const path = photo ? await writeMedia(connection, photo) : original?.photo;
      trip[key].push(key === "gallery" && !path ? null : {
        ...details,
        ...(path && { photo: path }),
        ...(!photo && original?.illustrative && { illustrative: true }),
      });
    }
  }
  return trip;
}

function readLifestyleDetails(form) {
  const vendors = form.get("vendors");
  if (typeof vendors !== "string" || vendors.length > 4000) {
    throw new CmsInputError("Enter the provider list in up to 4,000 characters.");
  }
  const details = { vendors: vendors.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).join("\n") };
  const locations = form.get("lifestyle-locations");
  if (locations !== null) {
    if (typeof locations !== "string" || locations.length > 6000 || providerLocations(locations).some((point) => !point)) {
      throw new CmsInputError("Enter each vendor location as Name | latitude, longitude.");
    }
    details.vendorLocations = locations.trim();
  }
  const description = form.get("lifestyle-description");
  if (description !== null) {
    if (typeof description !== "string" || description.trim().length > 500) {
      throw new CmsInputError("Enter a category introduction up to 500 characters.");
    }
    details.description = description.trim();
  }

  const rawCount = form.get("lifestyle-package-count");
  if (rawCount === null) return details;
  const count = Number(rawCount);
  if (typeof rawCount !== "string" || !/^\d+$/.test(rawCount) || count > maxLifestylePackages) {
    throw new CmsInputError(`A category can have up to ${maxLifestylePackages} packages.`);
  }

  details.packages = [];
  for (let index = 0; index < count; index++) {
    const entry = {};
    for (const { key, label, max } of lifestylePackageFields) {
      const value = form.get(`lifestyle-package-${index}-${key}`) ?? (key === "includes" ? "" : null);
      if (typeof value !== "string" || value.trim().length > max) {
        throw new CmsInputError(`Check “${label}” for package ${index + 1}.`);
      }
      entry[key] = value.trim();
    }
    if (!Object.values(entry).some(Boolean)) continue;
    if (!entry.name) throw new CmsInputError(`Enter a name for package ${index + 1}.`);
    if (entry.url) {
      entry.url = httpsUrl(entry.url);
      if (!entry.url) throw new CmsInputError(`Enter a valid HTTPS link for package ${index + 1}.`);
    }
    details.packages.push(entry);
  }
  return details;
}

export async function saveShowcaseCard(section, id, form, account) {
  if (!hasShowcase(section)) throw new CmsInputError("Choose a valid showcase.");
  const revision = formRevision(form);
  const isStay = section === "vip-stay";
  const isDestination = section === "stay-destinations";
  const isCommunity = section === "vip-community";
  const input = form.get("name");
  const name = typeof input === "string" ? input.trim() : "";
  if (!name || name.length > 240) throw new CmsInputError("Enter a name up to 240 characters.");

  const countryInput = isDestination ? form.get("country") : null;
  const country = typeof countryInput === "string" ? countryInput.trim().toUpperCase() : "";
  if (isDestination && !countryName(country)) {
    throw new CmsInputError("Enter a valid two-letter country code, such as ID for Indonesia.");
  }

  const lifestyleDetails = section === "vip-lifestyle" ? readLifestyleDetails(form) : null;
  const creatorHandles = {};
  const stayDetails = {};
  if (isStay) {
    const source = form.get("rateSource");
    if (source !== null && !stayRateSources.some(({ value }) => value === source)) {
      throw new CmsInputError("Choose manual pricing or partner PMS.");
    }
    if (source !== null) stayDetails.rateSource = source;
    for (const { key, label, max, number } of stayFields) {
      const raw = form.get(key);
      if (raw === null) continue;
      const value = typeof raw === "string" ? raw.trim() : "";
      if (typeof raw !== "string" || value.length > max || (number && value && !/^[1-9][0-9]*$/.test(value))) {
        throw new CmsInputError(`Enter a valid value for ${label.toLowerCase()}.`);
      }
      if (key === "country" && value && !countryName(value.toUpperCase())) {
        throw new CmsInputError("Enter a valid two-letter country code, such as ID for Indonesia.");
      }
      stayDetails[key] = key === "country" ? value.toUpperCase() : value;
    }
  }
  if (isCommunity) {
    for (const platform of creatorPlatforms) {
      const input = form.get(platform.key);
      if (input === null) continue;
      const handle = normalizeCreatorHandle(input, platform);
      if (handle === null) throw new CmsInputError(`Enter a valid ${platform.name} username, such as @yourname.`);
      creatorHandles[platform.key] = handle;
    }
  }
  const videoFile = isCommunity ? form.get("video") : null;
  const photoFile = form.get("photo");
  if (isCommunity && (videoFile?.size ?? 0) + (photoFile?.size ?? 0) > maxBatch) {
    throw new CmsInputError("Upload up to 8 MB per save. Publish large files separately.");
  }
  const tripEdits = isStay && form.get("trip-edit") === "1" ? await readTripEdits(form) : null;
  const video = await readVideoUpload(videoFile, "Creator video");
  const photo = await readCardUpload(form, "photo", "Card photo");
  const logo = isStay ? await readCardUpload(form, "logo", "Property logo") : null;
  if (!id && !photo && !isCommunity) throw new CmsInputError("Choose a photo for the new card.");

  await writeSection(section, revision, account, async ({ cards }, connection) => {
    const index = cards.findIndex((card) => card.id === id);
    if (id && index < 0) throw new CmsInputError("This card is no longer available. Refresh the editor.");
    if (isDestination && cards.some((entry) => entry.id !== id && entry.country === country)) {
      throw new CmsInputError("A destination card for that country already exists.");
    }
    const card = { id: id || randomUUID(), name };
    if (isDestination) card.country = country;
    const current = cards[index];
    const original = readShowcaseCards(section).find((entry) => entry.id === id);
    card.photo = photo ? await writeMedia(connection, photo)
      : isCommunity && form.get("photo-remove") === "on" ? null
      : form.get("photo-restore") === "on" && original ? original.photo : current ? current.photo : "";
    if (isCommunity) {
      if (current?.specialty) card.specialty = current.specialty;
      if (current?.profileUrl) card.profileUrl = current.profileUrl;
      for (const { key } of creatorPlatforms) card[key] = creatorHandles[key] ?? current?.[key] ?? "";
      card.video = video ? await writeVideo(connection, video)
        : form.get("video-remove") === "on" ? "" : current?.video ?? "";
    } else if (isStay) {
      if (current?.presentationOnly) card.presentationOnly = true;
      for (const key of [...stayFields.map((field) => field.key), "rateSource"]) {
        if (Object.hasOwn(stayDetails, key)) card[key] = stayDetails[key];
        else if (current?.[key] !== undefined) card[key] = current[key];
      }
      if (tripEdits) card.trip = await writeTrip(tripEdits, current ? stayTrip(current) : null, connection);
      else if (current?.trip) card.trip = current.trip;
      card.logo = logo ? await writeMedia(connection, logo)
        : form.get("logo-remove") === "on" ? ""
        : form.get("logo-restore") === "on" && original ? original.logo : current?.logo ?? "";
    } else if (lifestyleDetails) {
      if (current?.description !== undefined) card.description = current.description;
      if (current?.packages !== undefined) card.packages = current.packages;
      Object.assign(card, lifestyleDetails);
    }
    if (current) cards[index] = card;
    else cards.push(card);
  });
}

export async function deleteShowcaseCard(section, id, form, account) {
  if (!hasShowcase(section)) throw new CmsInputError("Choose a valid showcase.");
  const revision = formRevision(form);
  if (form.get("confirm") !== "on") throw new CmsInputError("Confirm that you want to delete this card.");
  await writeSection(section, revision, account, ({ cards }) => {
    const index = cards.findIndex((card) => card.id === id);
    if (index < 0) throw new CmsInputError("This card is no longer available. Refresh the editor.");
    cards.splice(index, 1);
  });
}

export async function getMedia(id) {
  if (!dbConfigured() || !mediaId.test(id)) return null;
  const db = await getDatabase();
  const [[row]] = await db.execute("SELECT body FROM vip_cms_media WHERE id = ?", [id]);
  return row?.body ?? null;
}

export async function getVideo(id) {
  if (!dbConfigured() || !mediaId.test(id)) return null;
  const db = await getDatabase();
  const [[row]] = await db.execute("SELECT body FROM vip_cms_videos WHERE id = ?", [id]);
  return row?.body ?? null;
}
