import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EditContactPanel from "@/components/EditContactPanel";
import EmailComposer from "@/components/EmailComposer";
import type { Contact, EmailRecord, EmailStatus } from "@/lib/types";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: contact } = await supabase
    .from("contacts")
    .select("*")
    .eq("id", id)
    .single();
  if (!contact) notFound();

  const { data: emails } = await supabase
    .from("emails")
    .select("*")
    .eq("contact_id", id)
    .order("created_at", { ascending: false });

  const c = contact as Contact;
  const history = (emails as EmailRecord[]) ?? [];

  return (
    <div className="space-y-6">
      <Link
        href="/contacts"
        className="inline-block text-sm text-slate-500 hover:underline"
      >
        ← Back to contacts
      </Link>

      <EditContactPanel contact={c} />

      <EmailComposer contact={c} />

      {history.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Email history</h2>
          <ul className="space-y-2">
            {history.map((e) => (
              <li
                key={e.id}
                className="rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-slate-900">
                    {e.subject || "(no subject)"}
                  </span>
                  <StatusBadge status={e.status} />
                </div>
                {e.body && (
                  <p className="mt-1 whitespace-pre-wrap text-slate-600">
                    {e.body}
                  </p>
                )}
                {e.error && (
                  <p className="mt-1 text-xs text-red-600">{e.error}</p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: EmailStatus }) {
  const styles: Record<EmailStatus, string> = {
    sent: "bg-emerald-50 text-emerald-700",
    failed: "bg-red-50 text-red-700",
    draft: "bg-slate-100 text-slate-600",
  };
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
