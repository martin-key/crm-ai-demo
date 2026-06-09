"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type ActionState = { error?: string } | null;

function readForm(formData: FormData) {
  return {
    name: (formData.get("name") as string | null)?.trim() ?? "",
    email: (formData.get("email") as string | null)?.trim() ?? "",
    company: (formData.get("company") as string | null)?.trim() || null,
    notes: (formData.get("notes") as string | null)?.trim() || null,
  };
}

export async function createContact(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { name, email, company, notes } = readForm(formData);
  if (!name || !email) return { error: "Name and email are required" };

  const { error } = await supabase.from("contacts").insert({
    user_id: user.id,
    name,
    email,
    company,
    notes,
  });
  if (error) return { error: error.message };

  revalidatePath("/contacts");
  return null;
}

export async function updateContact(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const id = formData.get("id") as string | null;
  if (!id) return { error: "Missing contact id" };

  const { name, email, company, notes } = readForm(formData);
  if (!name || !email) return { error: "Name and email are required" };

  const { error } = await supabase
    .from("contacts")
    .update({ name, email, company, notes })
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) return { error: error.message };

  revalidatePath("/contacts");
  revalidatePath(`/contacts/${id}`);
  return null;
}

export async function deleteContact(formData: FormData): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const id = formData.get("id") as string | null;
  if (!id) return;

  await supabase.from("contacts").delete().eq("id", id).eq("user_id", user.id);

  revalidatePath("/contacts");
  redirect("/contacts");
}
