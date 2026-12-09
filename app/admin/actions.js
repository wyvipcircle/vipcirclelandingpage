"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  authenticate, cmsConfigured, createSession, createStaff, deleteStaff, destroySession,
  emailAddress, requireSession, superAdminEmail, updateStaff,
} from "../cms/auth";
import { cmsSections } from "../cms/fields";
import { validPassword } from "../cms/password.mjs";
import { CmsInputError, deleteShowcaseCard, publishSection, saveShowcaseCard } from "../cms/store";

function serviceError(operation, error) {
  console.error("VIPCIRCLE CMS", operation, error.code || error.name);
  return { error: "The server could not finish this request. Please try again." };
}

export async function signIn(_previous, form) {
  if (!cmsConfigured()) return { error: "The CMS is waiting for server configuration." };
  try {
    const user = await authenticate(form.get("email"), form.get("password"));
    if (!user || !await createSession(user)) {
      return { error: "Sign-in was unsuccessful. Check your details or wait if you have tried several times." };
    }
  } catch (error) {
    return serviceError("sign in", error);
  }
  redirect("/admin");
}

export async function signOut() {
  await destroySession();
  redirect("/admin/login");
}

export async function publish(section, _previous, form) {
  const user = await requireSession();
  if (!Object.hasOwn(cmsSections, section)) return { error: "Choose a valid section." };

  try {
    await publishSection(section, form, user);
  } catch (error) {
    if (error instanceof CmsInputError) return { error: error.message };
    return serviceError("publish", error);
  }

  if (section === "footer") {
    for (const path of new Set(Object.values(cmsSections).map(({ path }) => path.split("#")[0]))) revalidatePath(path);
  } else {
    revalidatePath(cmsSections[section].path.split("#")[0]);
    if (section === "faq") revalidatePath("/");
    if (section === "vip-community") revalidatePath("/vip-community/events/[event]", "page");
  }
  redirect(`/admin?section=${section}&saved=1`);
}

export async function publishCard(section, id, _previous, form) {
  const user = await requireSession();
  try {
    await saveShowcaseCard(section, id, form, user);
  } catch (error) {
    if (error instanceof CmsInputError) return { error: error.message };
    return serviceError("publish card", error);
  }
  revalidatePath(cmsSections[section].path.split("#")[0]);
  if (section === "vip-stay" || section === "vip-lifestyle") revalidatePath("/");
  if (section === "vip-lifestyle" && id) revalidatePath(`/vip-lifestyle/${encodeURIComponent(id)}`);
  redirect(`/admin?section=${section}&cardSaved=${id ? "updated" : "added"}#showcase-cards`);
}

export async function removeCard(section, id, _previous, form) {
  const user = await requireSession();
  try {
    await deleteShowcaseCard(section, id, form, user);
  } catch (error) {
    if (error instanceof CmsInputError) return { error: error.message };
    return serviceError("delete card", error);
  }
  revalidatePath(cmsSections[section].path.split("#")[0]);
  if (section === "vip-stay" || section === "vip-lifestyle") revalidatePath("/");
  if (section === "vip-lifestyle" && id) revalidatePath(`/vip-lifestyle/${encodeURIComponent(id)}`);
  redirect(`/admin?section=${section}&cardSaved=deleted#showcase-cards`);
}

function staffError(operation, error) {
  if (error.code === "ER_DUP_ENTRY") return { error: "An Admin account already uses this email." };
  return serviceError(operation, error);
}

export async function saveAdmin(originalInput, _previous, form) {
  await requireSession();
  const protectedEmail = superAdminEmail();
  const originalEmail = emailAddress(originalInput);
  const email = emailAddress(form.get("email"));
  const password = form.get("password");
  const editing = originalInput !== null;

  if (editing && (!originalEmail || originalEmail === protectedEmail)) return { error: "Choose a valid Admin account." };
  if (!email || email === protectedEmail) return { error: "Use a valid email address other than the Super Admin’s." };
  if ((!editing || password !== "") && !validPassword(password)) return { error: "Use a password of 12–128 characters." };

  const status = form.get("status");
  if (editing && status !== "active" && status !== "inactive") return { error: "Choose an account status." };

  try {
    if (editing) {
      const active = status === "active";
      if (!await updateStaff(originalEmail, { email, password, active })) {
        return { error: "This account no longer exists. Return to the account list and try again." };
      }
    } else {
      await createStaff(email, password);
    }
  } catch (error) {
    return staffError("save admin", error);
  }

  revalidatePath("/admin/staff");
  redirect(`/admin/staff?edit=${encodeURIComponent(email)}&saved=${editing ? "updated" : "created"}`);
}

export async function removeAdmin(emailInput, _previous, form) {
  await requireSession();
  const protectedEmail = superAdminEmail();
  const email = emailAddress(emailInput);
  if (!email || email === protectedEmail) return { error: "Choose a valid Admin account." };
  if (form.get("confirm") !== "on") return { error: "Confirm that you want to delete this account." };

  try {
    if (!await deleteStaff(email)) return { error: "This account has already been removed." };
  } catch (error) {
    return serviceError("delete admin", error);
  }

  revalidatePath("/admin/staff");
  redirect("/admin/staff?saved=deleted");
}
