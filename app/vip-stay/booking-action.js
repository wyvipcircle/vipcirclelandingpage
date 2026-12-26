"use server";

import { submitApplication } from "../application-actions";
import { getContent } from "../cms/store";
import { baliToday } from "../r/stay-data";
import { bookedActivity } from "./activity-packages";
import { activityChoice, activityDateInTrip, activityQuantityLimit, validBookingDate } from "./booking-selection";
import { stayLifestyleActivities } from "./stay-lifestyle";
import { tripOptions } from "./trip";

export async function requestStay(id, form) {
  if (typeof id !== "string" || !(form instanceof FormData)) return { error: "Choose a valid property." };
  if ([...form.keys()].some((key) => key.startsWith("preview-")) || String(form.get("unit")).startsWith("preview-")) {
    return { error: "This selection is available in the presentation checkout only." };
  }
  const { showcaseCards } = await getContent("vip-stay");
  const property = showcaseCards.find((card) => card.id === id);
  if (!property) return { error: "This property is no longer listed." };
  if (property.presentationOnly) return { error: "This property is available in the presentation checkout only." };

  const checkIn = form.get("checkIn");
  const checkOut = form.get("checkOut");
  const guests = Number(form.get("guests"));
  if (!validBookingDate(checkIn) || !validBookingDate(checkOut) || checkIn < baliToday() || checkOut <= checkIn) {
    return { error: "Choose a valid check-in date and a later check-out date." };
  }
  const { units, activities: propertyActivities } = tripOptions(property);
  const activities = await stayLifestyleActivities(propertyActivities);
  const unit = units.find(({ id }) => id === form.get("unit"));
  if (!unit) return { error: "Select a current accommodation option." };
  if (!Number.isInteger(guests) || guests < 1 || guests > (Number(unit.guests) || 100)) {
    return { error: "Choose a valid guest count for this property." };
  }
  const addOns = [];
  for (const item of activities) {
    if (!form.has(item.id)) continue;
    const quantity = Number(form.get(item.id));
    const date = form.get(`${item.id}-date`);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > activityQuantityLimit(item, date, checkOut)) {
      return { error: "Choose a valid quantity for each add-on." };
    }
    const packageId = form.get(`${item.id}-package`);
    if (packageId !== null || date !== null) {
      const choice = activityChoice(item, packageId, date);
      if (!choice || !activityDateInTrip(date, baliToday(), checkIn, checkOut)) {
        return { error: "Choose an available add-on package and a date within your stay." };
      }
      const booked = bookedActivity(item, choice);
      if (booked.sampleOffer) return { error: "This package is unavailable for email booking." };
      addOns.push(`${quantity} × ${item.name} · ${booked.packageName} · ${date}`);
    } else if (item.reviewOnly || item.vendor) {
      return { error: "Choose a valid date for each trip extra." };
    } else {
      addOns.push(`${quantity} × ${item.name}`);
    }
  }
  if ([...form.keys()].some((key) => key.startsWith("activities-") && !activities.some(({ id }) => id === key.replace(/-(package|date)$/, "") && form.has(id)))) {
    return { error: "An add-on is no longer available. Refresh the property page and review your trip." };
  }

  const phone = String(form.get("phone") ?? "").trim();
  const firstName = String(form.get("firstName") ?? "").trim();
  const lastName = String(form.get("lastName") ?? "").trim();
  if (!firstName || !lastName || firstName.length > 59 || lastName.length > 60) {
    return { error: "Enter the guest’s first and last names." };
  }
  if (phone && (phone.length > 30 || !/^\+?[0-9 ()-]+$/.test(phone) || phone.replace(/\D/g, "").length < 6)) {
    return { error: "Enter a valid phone number or leave it blank." };
  }
  const voucher = form.get("voucher");
  if (voucher !== null && (typeof voucher !== "string" || !/^[A-Za-z0-9_-]{0,40}$/.test(voucher.trim()))) {
    return { error: "Enter a valid voucher code." };
  }
  const creatorId = form.get("creator");
  if (creatorId && voucher?.trim()) return { error: "Choose either a voucher or a creator recommendation." };
  let creator;
  if (creatorId) {
    const community = await getContent("vip-community");
    creator = community.showcaseCards.find(({ id }) => id === creatorId);
    if (!creator) return { error: "This creator is no longer listed. Select a current creator." };
  }

  const application = new FormData();
  application.set("name", firstName + " " + lastName);
  application.set("email", form.get("email") ?? "");
  const details = [
    "Direct VIP Stay booking request",
    `Property: ${property.name} (${property.id})`,
    `Check-in: ${checkIn}`,
    `Check-out: ${checkOut}`,
    `Guests: ${guests}`,
    `Stay option: ${unit.name}`,
    ...(phone ? [`Phone: ${phone}`] : []),
    ...(voucher?.trim() ? [`Voucher to verify: ${voucher.trim()}`] : []),
    ...(creator ? [`Recommended by: ${creator.name}`] : []),
    ...(addOns.length ? ["VIP Lifestyle add-ons:", ...addOns] : []),
  ].join("\n");
  if (details.length > 1600) return { error: "Reduce the number of add-ons, then try again." };
  application.set("description", details);

  const result = await submitApplication("stay", application);
  if (result.error?.startsWith("We couldn’t")) return { error: "We couldn’t send your booking request. Please try again." };
  return result;
}
