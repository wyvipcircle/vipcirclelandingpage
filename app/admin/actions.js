"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  authenticate, cmsConfigured, createSession, deactivateStaff, destroySession,
  emailAddress, requireSession, saveStaff,
} from "../cms/auth";
import { cmsSections } from "../cms/fields";
import { validPassword } from "../cms/password.mjs";
import { CmsInputError, publishSection } from "../cms/store";

function serviceError(operation, error) {
  console.error("VIPCIRCLE CMS", operation, error.code || error.name);
  return { error: "The server could not finish this request. Please try again." };
}

export async function signIn(_previous, form) {
  if (!cmsConfigured()) return { error: "The CMS is waiting for server configuration." };
  try {
    const user = await authenticate(form.get("email"), form.get("password"));
    if (!user) return { error: "Sign-in was unsuccessful. Check your details or wait if you have tried several times." };
    await createSession(user);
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
    for (const path of ["/", "/about-us", "/faq"]) revalidatePath(path);
  } else {
    revalidatePath(cmsSections[section].path.split("#")[0]);
    if (section === "faq") revalidatePath("/");
  }
  redirect(`/admin?section=${section}&saved=1`);
}

export async function changeStaff(_previous, form) {
  await requireSession("admin");
  const email = emailAddress(form.get("email"));
  const password = form.get("password");
  if (!email || email === emailAddress(process.env.CMS_ADMIN_EMAIL)) {
    return { error: "Enter a valid staff email other than the owner’s." };
  }
  if (!validPassword(password)) return { error: "Use a password of 12–128 characters." };

  try {
    await saveStaff(email, password);
  } catch (error) {
    return serviceError("save staff", error);
  }
  revalidatePath("/admin/staff");
  return { success: "Staff access updated. Share the password privately." };
}

export async function disableStaff(form) {
  await requireSession("admin");
  const email = emailAddress(form.get("email"));
  if (email) await deactivateStaff(email);
  revalidatePath("/admin/staff");
}
