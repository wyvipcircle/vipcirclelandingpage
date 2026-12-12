"use server";

import { lifestyleEditorial } from "./vip-lifestyle/categories";
import { noPropertyOta, otherPropertyPms, propertyOtaOptions, propertyPmsOptions } from "./property-application-options";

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

  if (kind === "property" || kind === "vendor") {
    details.contact_name = text(form, "contact_name", 120);
    details.location = text(form, "location", 120);
    if (kind === "vendor" && details.location === "__other_area__") {
      details.location = text(form, "other_location", 120);
      if (!details.location) return { error: "Enter your area in Bali." };
    }
    if (!details.contact_name || !details.location) return { error: "Enter the contact name and location." };
  }
  if (kind === "property") {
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
    details.handle = text(form, "handle", 51);
    details.platform = text(form, "platform", 12);
    details.niche = text(form, "niche", 120);
    details.social_url = httpsUrl(text(form, "social_url", 500));
    details.photo_url = httpsUrl(text(form, "photo_url", 500));
    if (!/^@?[a-z\d._]{1,50}$/i.test(details.handle)) return { error: "Enter a valid social handle." };
    if (!["instagram", "tiktok", "youtube"].includes(details.platform) || !details.niche
      || !details.social_url || !details.photo_url || !details.description) {
      return { error: "Complete your influencer profile with a niche, an introduction and HTTPS links for your profile and photo." };
    }
  }

  const url = process.env.SUPABASE_APPLICATIONS_URL;
  const key = process.env.SUPABASE_APPLICATIONS_PUBLISHABLE_KEY;
  if (!url || !key) return { error: unavailable };

  try {
    const result = await fetch(new URL("/rest/v1/rpc/vip_submit_application", url), {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key },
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
