"use client";

import type { ReactNode } from "react";

// Filter und Suche über langen Listen, überall gleich.

/** Kopf einer Liste: Filter links, Suche und Auswahl rechts. */
export function Toolbar({ filter, children }: { filter?: ReactNode; children: ReactNode }) {
  return (
    <div className="dash-toolbar">
      {filter}
      <div className="dash-toolbar-end">{children}</div>
    </div>
  );
}

export interface FilterOption<K extends string> {
  key: K;
  label: string;
  count?: number;
}

export function FilterTabs<K extends string>({ label, options, value, onChange }: { label: string; options: FilterOption<K>[]; value: K; onChange: (k: K) => void }) {
  return (
    <div role="group" aria-label={label} className="dash-tabs">
      {options.map((o) => (
        <button key={o.key} type="button" aria-pressed={value === o.key} onClick={() => onChange(o.key)} className="dash-tab">
          {o.label}
          {o.count !== undefined && <span className="nums text-[0.8125rem] text-muted">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SearchField({ id, label, value, onChange, className = "" }: { id: string; label: string; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <div className={`w-full sm:w-64 ${className}`}>
      <label htmlFor={id} className="sr-only">{label}</label>
      <input id={id} type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={label} autoComplete="off" spellCheck={false} className="dash-input" />
    </div>
  );
}

export function NoMatch({ onReset }: { onReset: () => void }) {
  return (
    <div className="px-5 py-10 text-center">
      <p className="font-medium">Nichts gefunden</p>
      <button type="button" onClick={onReset} className="dash-link mt-1">Suche und Filter zurücksetzen</button>
    </div>
  );
}
