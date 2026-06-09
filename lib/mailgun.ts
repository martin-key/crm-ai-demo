import Mailgun from "mailgun.js";
import formData from "form-data";

export type SendEmailParams = {
  to: string;
  subject: string;
  body: string;
};

export type SendEmailResult = {
  id: string;
  message: string;
};

export async function sendEmail({
  to,
  subject,
  body,
}: SendEmailParams): Promise<SendEmailResult> {
  const apiKey = process.env.MAILGUN_API_KEY;
  const domain = process.env.MAILGUN_DOMAIN;
  const from = process.env.MAILGUN_FROM;
  const url = process.env.MAILGUN_API_BASE || "https://api.mailgun.net";

  if (!apiKey || !domain || !from) {
    throw new Error(
      "Mailgun is not configured. Set MAILGUN_API_KEY, MAILGUN_DOMAIN and MAILGUN_FROM.",
    );
  }

  const mailgun = new Mailgun(formData);
  const mg = mailgun.client({ username: "api", key: apiKey, url });

  const html = body
    .split("\n")
    .map((line) => (line.trim() === "" ? "" : escapeHtml(line)))
    .join("<br />");

  const result = await mg.messages.create(domain, {
    from,
    to: [to],
    subject,
    text: body,
    html,
  });

  return { id: result.id ?? "", message: result.message ?? "" };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
