"use client";

import { useActionState } from "react";
import { createProject } from "@/app/dashboard/projekte/actions";
import WaitLink from "@/components/dashboard/ui/WaitLink";

// Neues Projekt: nur der Titel, der Rest folgt auf der Projektseite im Dashboard.
// Offen ist es über die Adresse (?neu=1), damit Schnellsuche und Übersicht direkt hierher führen.
export default function NewProject() {
  const [state, action, pending] = useActionState(createProject, {});
  return (
    <form action={action} className="dash-panel mb-5">
      <label htmlFor="np-title" className="dash-label">Titel des neuen Projekts</label>
      <div className="flex flex-wrap gap-2">
        <input
          id="np-title"
          name="title"
          required
          minLength={2}
          maxLength={80}
          autoFocus
          aria-invalid={Boolean(state.error)}
          aria-describedby="np-help"
          className="dash-input sm:!w-80"
        />
        <button type="submit" disabled={pending} className="dash-btn">{pending ? "Legt an…" : "Projekt anlegen"}</button>
        <WaitLink href="/dashboard/projekte" className="dash-btn-quiet">Abbrechen</WaitLink>
      </div>
      <p id="np-help" className="dash-help mt-2">Bleibt versteckt, bis du es auf der Projektseite freigibst.</p>
      {state.error && <p role="alert" className="mt-2 text-danger">{state.error}</p>}
    </form>
  );
}
