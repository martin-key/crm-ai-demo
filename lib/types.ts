export type Contact = {
  id: string;
  user_id: string;
  name: string;
  email: string;
  company: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type EmailStatus = "draft" | "sent" | "failed";

export type EmailRecord = {
  id: string;
  user_id: string;
  contact_id: string;
  prompt: string | null;
  subject: string | null;
  body: string | null;
  status: EmailStatus;
  mailgun_id: string | null;
  error: string | null;
  sent_at: string | null;
  created_at: string;
};

export type EmailDraft = {
  subject: string;
  body: string;
};
