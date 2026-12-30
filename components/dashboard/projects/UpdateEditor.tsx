"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { deleteUpdate, saveUpdate } from "@/app/dashboard/projekte/actions";
import { Check } from "@/components/dashboard/ui/Form";
import { State } from "@/components/dashboard/ui/Page";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";

export type UpdateDraft = {
  id?: string;
  version: string;
  title: string;
  body: string;
  published: boolean;
  publishedLocal: string;
  authorName?: string;
};

const fmt = new Intl.DateTimeFormat("de-CH", { dateStyle: "medium", timeZone: "Europe/Zurich" });

// Ein Changelog-Eintrag: geschlossen als Zeile, offen als kleines Formular.
function Entry({ slug, entry, open: initialOpen, onDone }: { slug: string; entry: UpdateDraft; open?: boolean; onDone?: () => void }) {
  const [open, setOpen] = useState(Boolean(initialOpen));
  const [state, action, pending] = useActionState(saveUpdate, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.ok) {
      if (!entry.id) form.current?.reset();
      setOpen(Boolean(!entry.id && initialOpen));
      onDone?.();
    }
  }, [state]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="dash-row w-[calc(100%+1.5rem)]"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate">
            {entry.version && <span className="nums mr-2.5 text-muted">{entry.version}</span>}
            {entry.title}
          </span>
          <span className="mt-0.5 block text-sm text-muted">
            {fmt.format(new Date(entry.publishedLocal))}
            {entry.authorName && `, von ${entry.authorName}`}
          </span>
        </span>
        <State tone={entry.published ? "aqua" : "muted"}>{entry.published ? "Veröffentlicht" : "Entwurf"}</State>
      </button>
    );
  }

  return (
    <div className="py-5">
      <form
        ref={form}
        // Selbst abschicken, damit der Text bei einem Fehler stehen bleibt
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          startTransition(() => action(data));
        }}
        className="flex flex-col gap-5"
      >
        <input type="hidden" name="project_slug" value={slug} />
        {entry.id && <input type="hidden" name="id" value={entry.id} />}
        <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
          <div>
            <label htmlFor={`v-${entry.id ?? "neu"}`} className="dash-label">Version</label>
            <input id={`v-${entry.id ?? "neu"}`} name="version" maxLength={30} defaultValue={entry.version} placeholder="z. B. 0.4" className="dash-input nums" />
          </div>
          <div>
            <label htmlFor={`t-${entry.id ?? "neu"}`} className="dash-label">Titel</label>
            <input id={`t-${entry.id ?? "neu"}`} name="title" required minLength={2} maxLength={140} defaultValue={entry.title} placeholder="Was ist neu?" className="dash-input" />
          </div>
        </div>
        <div>
          <label htmlFor={`b-${entry.id ?? "neu"}`} className="dash-label">Details</label>
          <textarea id={`b-${entry.id ?? "neu"}`} name="body" maxLength={4000} rows={5} defaultValue={entry.body} placeholder={"- Neu: …\n- Behoben: …"} className="dash-input" />
          <p className="dash-help mt-1">Markdown wie bei den News: Listen mit «-», **fett**, Links.</p>
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor={`d-${entry.id ?? "neu"}`} className="dash-label">Datum</label>
            <input id={`d-${entry.id ?? "neu"}`} name="published_at" type="datetime-local" required defaultValue={entry.publishedLocal} className="dash-input nums" />
          </div>
          <Check name="published" defaultChecked={entry.published}>Veröffentlicht</Check>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="text-sm">
            {pending ? null : state.error ? <span className="text-danger">{state.error}</span> : state.ok ? <span className="text-aqua">Gespeichert</span> : null}
          </p>
          <div className="flex gap-2">
            {entry.id && (
              <button type="button" className="dash-btn-quiet" onClick={() => setOpen(false)}>Schliessen</button>
            )}
            <button type="submit" disabled={pending} className="dash-btn">{pending ? "Speichert…" : entry.id ? "Speichern" : "Eintrag speichern"}</button>
          </div>
        </div>
      </form>
      {entry.id && (
        <form action={deleteUpdate} className="mt-2">
          <input type="hidden" name="id" value={entry.id} />
          <input type="hidden" name="project_slug" value={slug} />
          <SubmitButton confirm="Diesen Eintrag löschen?" busy="Löscht…" className="min-h-8 text-sm text-danger underline-offset-4 hover:underline active:opacity-70">
            Eintrag löschen
          </SubmitButton>
        </form>
      )}
    </div>
  );
}

export default function UpdateEditor({ slug, entries, nowLocal }: { slug: string; entries: UpdateDraft[]; nowLocal: string }) {
  return (
    <>
      <Entry slug={slug} entry={{ version: "", title: "", body: "", published: true, publishedLocal: nowLocal }} open />
      {entries.length > 0 && (
        <>
          <h3 className="mt-8 border-t border-line pt-5 font-sans text-[0.9375rem] font-medium tracking-normal">
            Bisherige Einträge <span className="nums ml-1.5 font-normal text-muted">{entries.length}</span>
          </h3>
          <ul className="dash-rows mt-2">
            {entries.map((e) => (
              <li key={e.id}><Entry slug={slug} entry={e} /></li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
