import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sendEmail } from "@/lib/mailgun";
import type { Contact } from "@/lib/types";

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  let payload: {
    contactId?: string;
    prompt?: string;
    subject?: string;
    body?: string;
  };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { contactId, prompt, subject, body } = payload;
  if (!contactId || !subject?.trim() || !body?.trim()) {
    return NextResponse.json(
      { error: "contactId, subject and body are required" },
      { status: 400 },
    );
  }

  const { data: contact, error: contactError } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", contactId)
    .single();
  if (contactError || !contact) {
    return NextResponse.json({ error: "Contact not found" }, { status: 404 });
  }
  const c = contact as Contact;

  try {
    const result = await sendEmail({ to: c.email, subject, body });

    await supabase.from("emails").insert({
      user_id: user.id,
      contact_id: c.id,
      prompt: prompt ?? null,
      subject,
      body,
      status: "sent",
      mailgun_id: result.id || null,
      sent_at: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, id: result.id });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to send email";

    await supabase.from("emails").insert({
      user_id: user.id,
      contact_id: c.id,
      prompt: prompt ?? null,
      subject,
      body,
      status: "failed",
      error: message,
    });

    return NextResponse.json({ error: message }, { status: 502 });
  }
}
