"use server";

import { baliAreas, otherBaliArea } from "./application-areas";
import { creatorApplicationPlatforms } from "./creator-application-platforms";
import { lifestyleEditorial } from "./vip-lifestyle/categories";
import { noPropertyOta, otherPropertyOta, otherPropertyPms, propertyOtaOptions, propertyPmsOptions } from "./property-application-options";

const applicationKinds = { stay: "stay", creator: "influencer", vendor: "vendor", partner: "property" };
const unavailable = "We couldn’t submit your application. Please try again later.";

function text(form, key, limit) {
  const value = form.get(key);
  const clean = typeof value === "string" ? value.trim() : "";
  return clean.length <= limit ? clean : "";
}

function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && url.href.length <= 500 ? url.href : "";
  } catch {
    return "";
  }
}

export async function submitApplication(intent, form) {
  if (typeof intent !== "string" || !Object.hasOwn(applicationKinds, intent) || !(form instanceof FormData)) {
    return { error: "Choose a valid application type." };
  }

  const kind = applicationKinds[intent];
  const name = text(form, "name", 120);
  const email = text(form, "email", 254).toLowerCase();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: "Enter your name and a valid email address." };
  }
  const details = { name, email };
  const phone = form.get("contact_whatsapp");
  if (typeof phone === "string" && phone.trim()) {
    details.contact_whatsapp = phone.trim().replace(/[ ().-]/g, "");
    if (!/^\+[1-9]\d{7,14}$/.test(details.contact_whatsapp)) {
      return { error: "Enter the contact number with its country code, for example +62." };
    }
  }

  if (kind === "property" || kind === "vendor") {
    details.contact_name = text(form, "contact_name", 120);
    const selectedArea = text(form, "location", 120);
    if (selectedArea !== otherBaliArea && !baliAreas.includes(selectedArea)) {
      return { error: "Select an area in Bali." };
    }
    details.location = selectedArea === otherBaliArea ? text(form, "other_location", 120) : selectedArea;
    if (!details.contact_name || !details.location) return { error: "Enter the contact name and area." };
  }
  if (kind === "property") {
    details.property_area = details.location;
    const bookingUrl = text(form, "booking_url", 500);
    const primaryOta = form.get("primary_ota");
    const otas = [...new Set(form.getAll("otas"))];
    if ((primaryOta && !propertyOtaOptions.includes(primaryOta)) ||
      otas.some((ota) => !propertyOtaOptions.includes(ota))) {
      return { error: "Choose OTAs from the list." };
    }
    if (otas.length > 1 && otas.includes(noPropertyOta)) {
      return { error: "Choose either your OTAs or direct bookings only." };
    }

    const otherOta = otas.includes(otherPropertyOta) ? text(form, "other_ota", 120) : "";
    if (otas.includes(otherPropertyOta) && !otherOta) {
      return { error: "Enter the name of the other OTA." };
    }

    const pms = form.get("pms");
    if (pms && !propertyPmsOptions.includes(pms)) return { error: "Choose a PMS from the list." };
    const pmsName = pms === otherPropertyPms ? text(form, "other_pms", 160) : pms;
    if (pms === otherPropertyPms && !pmsName) return { error: "Enter your PMS name up to 160 characters." };
    const companyInput = form.get("property_management_company");
    if (companyInput !== null && (typeof companyInput !== "string" || companyInput.trim().length > 160)) {
      return { error: "Enter a property management company name up to 160 characters." };
    }
    const company = companyInput?.trim();
    if (primaryOta || otas.length || pmsName || company) {
      details.profile_details = {
        onboarding: {
          ...(primaryOta && { primary_ota: primaryOta }),
          ...(otas.length && { otas }),
          ...(otherOta && { other_ota: otherOta }),
          ...(pmsName && { property_management_system: pmsName }),
          ...(company && { property_management_company: company }),
        },
      };
    }
    details.property_type = text(form, "property_type", 12);
    if (!["Villa", "Hotel", "Resort"].includes(details.property_type)) {
      return { error: "Choose a property type." };
    }
    if (bookingUrl) {
      details.booking_url = httpsUrl(bookingUrl);
      if (!details.booking_url) return { error: "Enter an HTTPS booking website." };
    }
  }
  if (kind === "vendor") {
    const category = text(form, "vendor_category", 60);
    if (category !== "other" && !Object.hasOwn(lifestyleEditorial, category)) {
      return { error: "Choose a vendor category." };
    }
    details.vendor_category = category;
    if (category === "other") {
      details.vendor_other_category = text(form, "vendor_other_category", 60);
      if (!details.vendor_other_category) return { error: "Enter your business category." };
    }
    details.service = text(form, "service", 120);
    if (!details.service) return { error: "Enter the service your business offers." };
  }
  if (kind !== "property") details.description = text(form, "description", kind === "stay" ? 1600 : 800);
  if (kind === "influencer") {
    details.location = text(form, "location", 120);
    if (!details.contact_whatsapp || !details.location || !details.description) {
      return { error: "Enter your WhatsApp number, where you’re based, and a short introduction." };
    }
    const selected = [...new Set(form.getAll("platforms"))];
    if (!selected.length || selected.some((key) => !creatorApplicationPlatforms.some((platform) => platform.key === key))) {
      return { error: "Select at least one social platform." };
    }
    details.social_links = {};
    for (const { key, label, host, path } of creatorApplicationPlatforms) {
      if (!selected.includes(key)) continue;
      const link = httpsUrl(text(form, key + "_url", 500));
      const url = link && new URL(link);
      if (!url || ![host, "www." + host, "m." + host].includes(url.host) || !path.test(url.pathname)) {
        return { error: `Enter a valid HTTPS ${label} profile link.` };
      }
      details.social_links[key] = link;
    }
  }

  const url = process.env.SUPABASE_APPLICATIONS_URL;
  const key = process.env.SUPABASE_APPLICATIONS_PUBLISHABLE_KEY;
  if (!url || !key) return { error: unavailable };

  try {
    const result = await fetch(new URL("/rest/v1/rpc/vip_submit_application", url), {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ application_kind: kind, details }),
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (!result.ok) {
      if (result.status === 409) {
        const duplicate = await result.json().catch(() => null);
        if (duplicate?.code === "PT409") {
          return { error: "An application with these details is already on file. Contact VIPCIRCLE if you need to update it." };
        }
      }
      console.error("VIPCIRCLE application intake HTTP status", result.status);
      return { error: unavailable };
    }
    return { success: true };
  } catch (error) {
    console.error("VIPCIRCLE application intake", error.name);
    return { error: unavailable };
  }
}
