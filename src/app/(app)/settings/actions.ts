"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

export async function setLanguageAction(formData: FormData) {
  const lang = String(formData.get("language") ?? "en");
  const locale = lang === "el" ? "el" : "en";

  const jar = await cookies();
  jar.set("agency_os_locale", locale, { path: "/", maxAge: 60 * 60 * 24 * 365 });

  revalidatePath("/");
}
