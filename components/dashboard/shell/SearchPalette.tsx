"use client";

import { useRouter } from "next/navigation";
import { useDeferredValue, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { signOut } from "@/app/login/actions";
import { useShell } from "@/components/dashboard/shell/Shell";
import { SEARCH_GROUPS, searchFilter, type SearchItem } from "@/lib/dashboard/nav";

const FRESH = 120_000;

// Schnellsuche (Strg+K). Ein echtes <dialog>: der Browser sperrt den Rest der Seite,
// schliesst mit Escape und gibt den Fokus danach zurück. Der Fokus bleibt im Eingabefeld,
// die Auswahl wandert per Pfeiltasten (Muster "Combobox mit Liste").
export default function SearchPalette({
  items,
  sourceUrl,
}: {
  /** Seiten und Aktionen, die diese Person öffnen darf */
  items: SearchItem[];
  /** Liefert Projekte und Personen, erst beim ersten Öffnen abgefragt */
  sourceUrl?: string;
}) {
  const { searchOpen, closeSearch } = useShell();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const loadedAt = useRef(0);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const [extra, setExtra] = useState<SearchItem[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (searchOpen && !el.open) {
      setQuery("");
      setAt(0);
      el.showModal();
      input.current?.focus();
    } else if (!searchOpen && el.open) {
      el.close();
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || !sourceUrl || Date.now() - loadedAt.current < FRESH) return;
    const stop = new AbortController();
    setStatus("loading");
    fetch(sourceUrl, { signal: stop.signal, cache: "no-store" })
      .then(async (res) => {
        // Abgelaufener Login leitet auf /login um, dann kommt kein JSON
        if (!res.ok || res.redirected) throw new Error("Suche nicht ladbar");
        const data = (await res.json()) as { items: SearchItem[] };
        setExtra(data.items);
        loadedAt.current = Date.now();
        setStatus("idle");
      })
      .catch(() => {
        if (!stop.signal.aborted) setStatus("error");
      });
    return () => stop.abort();
  }, [searchOpen, sourceUrl]);

  const deferred = useDeferredValue(query);
  const results = useMemo(() => searchFilter([...items, ...extra], deferred), [items, extra, deferred]);
  const active = Math.min(at, Math.max(0, results.length - 1));

  const move = (to: number) => {
    if (!results.length) return;
    const next = (to + results.length) % results.length;
    setAt(next);
    list.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" });
  };

  function run(item: SearchItem | undefined, newTab = false) {
    if (!item) return;
    if (item.action === "signout") {
      closeSearch();
      startTransition(() => signOut());
      return;
    }
    if (!item.href) return;
    if (newTab) {
      window.open(item.href, "_blank", "noopener");
      return;
    }
    closeSearch();
    if (item.href.startsWith("/dashboard")) startTransition(() => router.push(item.href!));
    else window.location.assign(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    // Während einer Eingabe mit Umlaut-Tasten nicht dazwischenfunken
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown") move(active + 1);
    else if (e.key === "ArrowUp") move(active - 1);
    else if (e.key === "PageDown") move(Math.min(active + 5, results.length - 1));
    else if (e.key === "PageUp") move(Math.max(active - 5, 0));
    else if (e.key === "Enter") run(results[active], e.ctrlKey || e.metaKey);
    // Einziges Bedienelement ist das Feld selbst: Tab bleibt hier
    else if (e.key !== "Tab") return;
    e.preventDefault();
  }

  return (
    <dialog
      ref={dialog}
      aria-label="Schnellsuche"
      className="dash dash-palette"
      onClose={closeSearch}
      onClick={(e) => e.target === e.currentTarget && closeSearch()}
    >
      <div className="flex shrink-0 items-center gap-3 border-b border-line px-5">
        <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-muted" aria-hidden fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round">
          <circle cx="9" cy="9" r="5.25" />
          <path d="m13 13 3.5 3.5" />
        </svg>
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label="Seiten, Projekte, Personen und Aktionen suchen"
          aria-expanded={results.length > 0}
          aria-controls="suche-liste"
          aria-autocomplete="list"
          aria-activedescendant={results[active] ? `suche-${active}` : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setAt(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Wohin, oder was möchtest du tun?"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="go"
          className="h-14 min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-[#8a8884]"
        />
        <button type="button" tabIndex={-1} onClick={closeSearch} className="dash-kbd transition-colors hover:text-ink active:opacity-70">
          Esc
        </button>
      </div>

      <div ref={list} id="suche-liste" role="listbox" aria-label="Ergebnisse" className="min-h-0 flex-1 overflow-y-auto overscroll-contain py-2">
        {SEARCH_GROUPS.map((group) => {
          const rows = results.flatMap((item, i) => (item.group === group ? [{ item, i }] : []));
          if (!rows.length) return null;
          return (
            <div key={group} role="group" aria-label={group} className="pb-2">
              <p aria-hidden className="px-5 pb-1 pt-3 text-[0.8125rem] text-muted">{group}</p>
              {rows.map(({ item, i }) => (
                <div
                  key={`${group}-${item.id}`}
                  id={`suche-${i}`}
                  data-index={i}
                  role="option"
                  aria-selected={i === active}
                  className="dash-option"
                  onMouseMove={() => i !== active && setAt(i)}
                  onClick={(e) => run(item, e.ctrlKey || e.metaKey)}
                >
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {item.hint && <span className="max-w-[45%] shrink-0 truncate text-sm text-muted">{item.hint}</span>}
                </div>
              ))}
            </div>
          );
        })}
        {!results.length && status !== "loading" && (
          <p className="px-5 py-8 text-muted">Nichts gefunden für «{query.trim()}».</p>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line px-5 py-2.5 text-[0.8125rem] text-muted">
        <span aria-live="polite">
          {status === "loading"
            ? "Projekte und Team werden geladen…"
            : status === "error"
              ? "Projekte und Team sind gerade nicht ladbar."
              : query.trim()
                ? results.length === 1 ? "1 Treffer" : `${results.length} Treffer`
                : "Tippen findet auch Projekte und Personen"}
        </span>
        <span aria-hidden className="hidden items-center gap-2 sm:flex">
          <kbd className="dash-kbd">↑</kbd><kbd className="dash-kbd">↓</kbd> wählen <kbd className="dash-kbd ml-2">Enter</kbd> öffnen
        </span>
      </div>
    </dialog>
  );
}
