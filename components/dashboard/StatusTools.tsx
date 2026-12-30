"use client";

import { startTransition, useActionState, useState } from "react";
import { reviewIncident, saveIncidentNote, sendTestAlert, type TestState } from "@/app/dashboard/status/actions";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";

export function TestAlert() {
  const [state, setState] = useState<TestState>({});
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <button
        type="button"
        disabled={busy}
        className="dash-btn-quiet"
        onClick={async () => {
          setBusy(true);
          try {
            setState(await sendTestAlert());
          } catch {
            setState({ error: "Der Test-Alarm konnte nicht verschickt werden." });
          }
          setBusy(false);
        }}
      >
        {busy ? "Sendet…" : "Test-Alarm senden"}
      </button>
      <div aria-live="polite" className="text-sm">
        {state.error && <p className="mt-3 text-danger">{state.error}</p>}
        {state.results && (
          <ul className="mt-3 flex flex-col gap-1">
            {state.results.map((r) => (
              <li key={r.channel} className={r.ok ? "text-aqua" : "text-danger"}>
                {r.channel}: {r.ok ? "verschickt" : `fehlgeschlagen${r.error ? ` (${r.error})` : ""}`}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export type Review = "pending" | "confirmed" | "rejected";

export function ReviewButtons({ id, review }: { id: number; review: Review }) {
  const [state, action] = useActionState(reviewIncident, {});
  return (
    <form action={action} className="mt-3 flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      {review !== "confirmed" && (
        <SubmitButton name="review" value="confirmed" busy="Speichert…" className={review === "pending" ? "dash-btn" : "dash-btn-quiet"}>Echter Ausfall</SubmitButton>
      )}
      {review !== "rejected" && <SubmitButton name="review" value="rejected" busy="Speichert…">Kein Ausfall</SubmitButton>}
      {state.error && <p role="alert" className="text-sm text-danger">{state.error}</p>}
    </form>
  );
}

export function IncidentNote({ id, note }: { id: number; note: string }) {
  const [state, action, pending] = useActionState(saveIncidentNote, {});
  return (
    <form
      // Selbst abschicken, damit der Text bei einem Fehler stehen bleibt
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="mt-4 flex max-w-[44rem] flex-col gap-2"
    >
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`note-${id}`} className="dash-label !mb-0">Hinweis auf der Statusseite</label>
      <textarea id={`note-${id}`} name="note" maxLength={500} rows={2} defaultValue={note} placeholder="z. B. Stromausfall im Glarnerland, wir sind dran." className="dash-input" />
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className="dash-btn-quiet">{pending ? "Speichert…" : "Hinweis speichern"}</button>
        <span aria-live="polite" className="text-sm">
          {state.error ? <span className="text-danger">{state.error}</span> : state.ok ? <span className="text-aqua">Gespeichert</span> : null}
        </span>
      </div>
    </form>
  );
}
