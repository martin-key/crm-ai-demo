import Link from "next/link";
import { deleteContact } from "@/actions/contacts";
import type { Contact } from "@/lib/types";

export default function ContactList({ contacts }: { contacts: Contact[] }) {
  if (contacts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
        No contacts yet. Add your first contact to get started.
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {contacts.map((c) => (
        <li
          key={c.id}
          className="flex items-center justify-between gap-4 px-5 py-4"
        >
          <Link href={`/contacts/${c.id}`} className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">
              {c.name}
            </p>
            <p className="truncate text-sm text-slate-500">
              {c.email}
              {c.company ? ` · ${c.company}` : ""}
            </p>
          </Link>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href={`/contacts/${c.id}`}
              className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-100"
            >
              Email
            </Link>
            <form action={deleteContact}>
              <input type="hidden" name="id" value={c.id} />
              <button
                type="submit"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 transition-colors hover:bg-slate-50"
              >
                Delete
              </button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}
