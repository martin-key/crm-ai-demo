import Anthropic from "@anthropic-ai/sdk";
import type { Contact, EmailDraft } from "./types";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";

export async function generateEmail({
  contact,
  prompt,
}: {
  contact: Contact;
  prompt: string;
}): Promise<EmailDraft> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Add it to your environment to generate emails.",
    );
  }

  const anthropic = new Anthropic({ apiKey });

  const contactContext = [
    `Name: ${contact.name}`,
    `Email: ${contact.email}`,
    contact.company ? `Company: ${contact.company}` : null,
    contact.notes ? `Notes: ${contact.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const system =
    "You are an assistant that drafts professional, concise, friendly CRM/sales emails. " +
    "Write in the SAME language as the user's instruction. " +
    "Personalize the email using the contact details provided, but never invent facts " +
    "that are not given. Keep it short — a greeting, a few short paragraphs, a clear " +
    "call to action, and a sign-off. " +
    'Respond with ONLY a JSON object of the exact form {"subject": "...", "body": "..."} ' +
    "and nothing else. The body must be plain text with line breaks (no markdown, no HTML).";

  const userMessage = `Contact details:\n${contactContext}\n\nInstruction for this email:\n${prompt}`;

  const response = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system,
    messages: [{ role: "user", content: userMessage }],
  });

  const text = response.content
    .map((block) => (block.type === "text" ? block.text : ""))
    .join("");

  return parseEmail(text);
}

function parseEmail(text: string): EmailDraft {
  // Extract a JSON object even if the model wrapped it in prose or code fences.
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]) as Partial<EmailDraft>;
      if (typeof parsed.subject === "string" && typeof parsed.body === "string") {
        return { subject: parsed.subject, body: parsed.body };
      }
    } catch {
      // Fall through to the line-based fallback.
    }
  }

  const lines = text.trim().split("\n");
  return {
    subject: lines[0]?.replace(/^subject:\s*/i, "").trim() || "New email",
    body: lines.slice(1).join("\n").trim() || text.trim(),
  };
}
