"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  createContact,
  updateContact,
  type ActionState,
} from "@/actions/contacts";
import type { Contact } from "@/lib/types";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export default function ContactForm({
  contact,
  onClose,
}: {
  contact?: Contact;
  onClose?: () => void;
}) {
  const isEdit = Boolean(contact);
  const action = isEdit ? updateContact : createContact;
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    null,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    // When a submit finishes with no error, treat it as success.
    if (wasPending.current && !pending && state === null) {
      if (!isEdit) formRef.current?.reset();
      onClose?.();
    }
    wasPending.current = pending;
  }, [pending, state, isEdit, onClose]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      {isEdit && <input type="hidden" name="id" value={contact!.id} />}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Name *
          </label>
          <input
            name="name"
            required
            defaultValue={contact?.name}
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Email *
          </label>
          <input
            type="email"
            name="email"
            required
            defaultValue={contact?.email}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">
          Company
        </label>
        <input
          name="company"
          defaultValue={contact?.company ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">
          Notes
        </label>
        <textarea
          name="notes"
          rows={3}
          defaultValue={contact?.notes ?? ""}
          className={inputClass}
        />
      </div>

      {state?.error && <p className="text-sm text-red-600">{state.error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
        >
          {pending ? "Saving…" : isEdit ? "Save changes" : "Add contact"}
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
