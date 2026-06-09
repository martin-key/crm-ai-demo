"use client";

import { useState } from "react";
import ContactForm from "./ContactForm";
import type { Contact } from "@/lib/types";

export default function EditContactPanel({ contact }: { contact: Contact }) {
  const [editing, setEditing] = useState(false);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {!editing ? (
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-lg font-semibold text-slate-900">
              {contact.name}
            </h1>
            <p className="text-sm text-slate-500">
              {contact.email}
              {contact.company ? ` · ${contact.company}` : ""}
            </p>
            {contact.notes && (
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                {contact.notes}
              </p>
            )}
          </div>
          <button
            onClick={() => setEditing(true)}
            className="shrink-0 rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Edit
          </button>
        </div>
      ) : (
        <>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">
            Edit contact
          </h2>
          <ContactForm contact={contact} onClose={() => setEditing(false)} />
        </>
      )}
    </div>
  );
}
