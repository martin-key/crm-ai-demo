import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { generateEmail } from "@/lib/anthropic";
import type { Contact } from "@/lib/types";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let payload: { contactId?: string; prompt?: string };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { contactId, prompt } = payload;
  if (!contactId || !prompt?.trim()) {
    return NextResponse.json(
      { error: "contactId and prompt are required" },
      { status: 400 },
    );
  }

  // RLS scopes this to the current user's contacts.
  const { data: contact, error } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", contactId)
    .single();
  if (error || !contact) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }

  try {
    const draft = await generateEmail({ contact: contact as Contact, prompt });
    return NextResponse.json(draft);
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to generate email";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
