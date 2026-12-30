"use client";

import { startTransition, useActionState } from "react";
import { createMember, type SaveState } from "@/app/dashboard/actions";
import WaitLink from "@/components/dashboard/ui/WaitLink";

// Offen über die Adresse (?neu=1), wie beim neuen Projekt.
export default function AddMember() {
  const [state, action, pending] = useActionState<SaveState, FormData>(createMember, {});
  return (
    <form
      // Selbst abschicken, damit die Eingaben bei einem Fehler stehen bleiben
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="dash-panel mb-5"
    >
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label htmlFor="new-name" className="dash-label">Name</label>
          <input id="new-name" name="name" required maxLength={80} autoFocus className="dash-input" placeholder="Vor- und Nachname" />
        </div>
        <div>
          <label htmlFor="new-email" className="dash-label">Login-E-Mail</label>
          <input id="new-email" name="email" type="email" spellCheck={false} autoComplete="off" className="dash-input" placeholder="optional" />
        </div>
        <div>
          <label htmlFor="new-role" className="dash-label">Rolle</label>
          <input id="new-role" name="role" maxLength={80} className="dash-input" placeholder="z.B. Video & Schnitt" />
        </div>
      </div>
      <p className="dash-help mt-3">Neue Mitglieder sind zuerst versteckt. Du ergänzt Projekte und schaltest sie danach sichtbar.</p>
      {state.error && <p role="alert" className="mt-3 text-danger">{state.error}</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="submit" disabled={pending} className="dash-btn">{pending ? "Legt an…" : "Mitglied anlegen"}</button>
        <WaitLink href="/dashboard/team" className="dash-btn-quiet">Abbrechen</WaitLink>
      </div>
    </form>
  );
}
