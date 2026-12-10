"use server";

import { revalidatePath } from "next/cache";
import { emailAddress } from "../cms/auth";
import { dbConfigured } from "../cms/db";
import { readSection } from "../cms/store";
import { guestCountryCodes } from "./guest-countries";
import { addGatheringGuest } from "./gathering-guests";
import { communityGatherings, gatheringHref } from "./gatherings";

function formText(form, key, max) {
  const value = form.get(key);
  return typeof value === "string" && value.trim().length <= max ? value.trim() : "";
}

async function avatarPhoto(file) {
  if (!(file instanceof File) || !file.size) return null;
  if (file.size > 2 * 1024 * 1024) throw new Error("Choose a profile photo under 2 MB.");
  const { default: sharp } = await import("sharp");
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 20_000_000 });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format)) throw new Error();
    return await image.rotate().resize(320, 320, { fit: "cover", position: "attention" }).webp({ quality: 82 }).toBuffer();
  } catch {
    throw new Error("Choose a valid JPG, PNG, or WebP profile photo.");
  }
}

export async function registerGatheringGuest(id, _previous, form) {
  if (!dbConfigured() || typeof id !== "string" || !(form instanceof FormData)) {
    return { error: "Guest registration is currently unavailable." };
  }
  const name = formText(form, "name", 100);
  const email = emailAddress(form.get("email"));
  const phone = formText(form, "phone", 30);
  const country = formText(form, "country", 2);
  const contact = formText(form, "contact", 80);
  const publicProfile = form.get("publicProfile") === "on";
  if (!name || !email || !/^[+\d][\d() .-]*$/.test(phone) || phone.replace(/\D/g, "").length < 6 || !guestCountryCodes.has(country)) {
    return { error: "Enter your name, email, phone number, and country." };
  }

  try {
    const { values } = await readSection("vip-community");
    const event = communityGatherings(values).find((item) => item.id === id);
    if (!event?.date || !event.venue) return { error: "Guest registration opens once the date and venue are confirmed." };
    let photo;
    try {
      photo = publicProfile ? await avatarPhoto(form.get("photo")) : null;
    } catch (error) {
      return { error: error.message };
    }
    await addGatheringGuest(id, { name, email, phone, contact, country, publicProfile, photo });
  } catch (error) {
    console.error("Could not register gathering guest", error.code || error.name);
    return { error: "We couldn’t save your registration. Please try again." };
  }
  revalidatePath(gatheringHref(id));
  return { success: true };
}
