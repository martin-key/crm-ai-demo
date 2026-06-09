import { createClient } from "@/lib/supabase/server";
import AddContactPanel from "@/components/AddContactPanel";
import ContactList from "@/components/ContactList";
import type { Contact } from "@/lib/types";

export default async function ContactsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("contacts")
    .select("*")
    .order("created_at", { ascending: false });

  const contacts = (data as Contact[]) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900">
          Contacts
        </h1>
        <p className="text-sm text-slate-500">
          {contacts.length} contact{contacts.length === 1 ? "" : "s"}
        </p>
      </div>

      <AddContactPanel />

      <ContactList contacts={contacts} />
    </div>
  );
}
