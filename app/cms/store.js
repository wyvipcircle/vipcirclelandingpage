import { randomUUID } from "node:crypto";
import { cache } from "react";
import { dbConfigured, getDatabase } from "./db";
import { defaultValues, sectionFields } from "./fields";
import { emailAddress } from "./auth";

const maxFile = 4 * 1024 * 1024;
const maxBatch = 8 * 1024 * 1024;
const maxEncodedFile = 2 * 1024 * 1024;
const permittedFormats = new Set(["jpeg", "png", "webp", "avif", "heif"]);
const mediaId = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

export class CmsInputError extends Error {}

function decodeRow(section, row) {
  const values = defaultValues(section);
  const stored = row ? JSON.parse(row.body) : {};

  for (const key of Object.keys(values)) {
    if (Object.hasOwn(stored, key) && typeof stored[key] === typeof values[key]) values[key] = stored[key];
  }

  return { values, revision: row?.revision ?? 0 };
}

export async function readSection(section) {
  if (!dbConfigured()) return decodeRow(section);
  const db = await getDatabase();
  const [[row]] = await db.execute("SELECT body, revision FROM vip_cms_content WHERE section = ?", [section]);
  return decodeRow(section, row);
}

export const getContent = cache(async (section) => {
  try {
    return (await readSection(section)).values;
  } catch (error) {
    console.error("VIPCIRCLE CMS could not read the published section", section, error.code || error.name);
    return defaultValues(section);
  }
});

async function makeWebp(file, label) {
  try {
    const { default: sharp } = await import("sharp");
    const photo = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 30_000_000 });
    const metadata = await photo.metadata();
    if (!permittedFormats.has(metadata.format)) throw new Error("Unsupported image format");
    const body = await photo.rotate().resize({
      width: 1920,
      height: 1600,
      fit: "inside",
      withoutEnlargement: true,
    }).webp({ quality: 86 }).toBuffer();
    if (body.length > maxEncodedFile) throw new Error("Image is too large");
    return body;
  } catch {
    throw new CmsInputError(`${label}: use a valid JPG, PNG, WebP, or AVIF image under 4 MB.`);
  }
}

export async function publishSection(section, form, account) {
  const fields = sectionFields(section);
  const revision = form.get("revision");
  if (!fields || typeof revision !== "string" || !/^\d{1,10}$/.test(revision)) {
    throw new CmsInputError("Refresh the editor and try again.");
  }

  const values = {};
  const uploads = [];
  let totalSize = 0;
  for (const [key, { kind, label }] of Object.entries(fields)) {
    if (kind === "image") {
      const file = form.get(key);
      if (!file || typeof file === "string" || file.size === 0) continue;
      totalSize += file.size;
      if (file.size > maxFile || totalSize > maxBatch) {
        throw new CmsInputError("Use at most 4 MB per image and 8 MB across one save.");
      }
      uploads.push({ key, file, label });
      continue;
    }

    if (kind === "boolean") {
      values[key] = form.get(key) === "on";
      continue;
    }

    const value = form.get(key);
    const limit = kind === "long" ? 4000 : 240;
    if (typeof value !== "string" || !value.trim() || value.trim().length > limit) {
      throw new CmsInputError(`${label}: enter between 1 and ${limit} characters.`);
    }

    values[key] = value.trim();
    if (kind === "email" && !emailAddress(values[key])) throw new CmsInputError("Enter a valid contact email.");
  }

  const media = [];
  for (const { key, file, label } of uploads) {
    const id = randomUUID();
    media.push({ key, id, body: await makeWebp(file, label) });
  }

  const db = await getDatabase();
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    await connection.execute(`
      INSERT INTO vip_cms_content (section, body, revision, updated_by) VALUES (?, '{}', 0, ?)
      ON DUPLICATE KEY UPDATE section = section
    `, [section, account.email]);
    const [[row]] = await connection.execute("SELECT body, revision FROM vip_cms_content WHERE section = ? FOR UPDATE", [section]);
    if (row.revision !== Number(revision)) {
      throw new CmsInputError("Someone published this section after you opened it. Copy any unsaved changes, then refresh the editor.");
    }

    const published = { ...decodeRow(section, row).values, ...values };
    for (const [key, field] of Object.entries(fields)) {
      if (field.kind === "image" && form.get(`${key}-restore`) === "on") published[key] = field.value;
    }
    for (const { key, id, body } of media) {
      await connection.execute("INSERT INTO vip_cms_media (id, body) VALUES (?, ?)", [id, body]);
      published[key] = `/cms-media/${id}`;
    }
    const overrides = Object.fromEntries(Object.entries(published).filter(([key, value]) => value !== fields[key].value));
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

export async function getMedia(id) {
  if (!dbConfigured() || !mediaId.test(id)) return null;
  const db = await getDatabase();
  const [[row]] = await db.execute("SELECT body FROM vip_cms_media WHERE id = ?", [id]);
  return row?.body ?? null;
}
