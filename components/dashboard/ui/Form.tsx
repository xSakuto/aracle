"use client";

import { startTransition, useActionState, useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import type { SaveState } from "@/app/dashboard/actions";

// Gemeinsame Teile der grossen Formulare (Profil, News, Projekt).

export function FormSection({ title, help, children }: { title: string; help: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 py-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
      <div className="lg:pt-5">
        <h2 className="dash-h2">{title}</h2>
        <p className="dash-help mt-1.5">{help}</p>
      </div>
      <div className="dash-panel flex min-w-0 flex-col gap-6">{children}</div>
    </section>
  );
}

export function Check({ children, ...props }: React.ComponentProps<"input">) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3">
      <input type="checkbox" {...props} className="dash-check" />
      <span>{children}</span>
    </label>
  );
}

const LEAVE = "Deine Änderungen sind noch nicht gespeichert. Seite trotzdem verlassen?";

// Warnt, bevor ungespeicherte Änderungen verloren gehen: beim Schliessen des Tabs und beim
// Klick auf einen Link im Dashboard (den bekommt der Browser sonst nicht als Verlassen mit).
function useUnsavedWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const onLeave = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const link = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.origin !== location.origin || link.pathname === location.pathname) return;
      if (window.confirm(LEAVE)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    addEventListener("beforeunload", onLeave);
    document.addEventListener("click", onClick, true);
    return () => {
      removeEventListener("beforeunload", onLeave);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
}

/**
 * Speichern mit Rückmeldung. Schickt das Formular selbst ab statt über `action`:
 * React leert sonst nach jedem Absenden die Felder, auch wenn der Server einen Fehler meldet.
 */
export function useSaveForm(action: (prev: SaveState, form: FormData) => Promise<SaveState>) {
  const [state, submit, pending] = useActionState(action, {});
  const [dirty, setDirty] = useState(false);
  const touch = useCallback(() => setDirty(true), []);

  useEffect(() => {
    if (state.ok) setDirty(false);
  }, [state]);
  useUnsavedWarning(dirty);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => submit(data));
  };
  return { state, pending, dirty, touch, form: { onSubmit, onChange: touch } };
}

/** Bleibt am unteren Rand stehen: Stand links, Speichern rechts. */
export function SaveBar({
  state,
  pending,
  dirty,
  disabled = false,
  label = "Speichern",
  saved = "Gespeichert",
}: {
  state: SaveState;
  pending: boolean;
  dirty: boolean;
  disabled?: boolean;
  label?: string;
  saved?: string;
}) {
  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-x-6 gap-y-2 mt-3 border-t border-line bg-bg py-4">
      <p aria-live="polite" className="text-sm">
        {pending ? (
          <span className="text-muted">Speichert…</span>
        ) : state.error ? (
          <span className="text-danger">{state.error}</span>
        ) : dirty ? (
          <span className="text-glow">Ungespeicherte Änderungen</span>
        ) : state.ok ? (
          <span className="text-aqua">{saved}</span>
        ) : null}
      </p>
      <button type="submit" disabled={pending || disabled} className="dash-btn">
        {pending ? "Speichert…" : label}
      </button>
    </div>
  );
}
