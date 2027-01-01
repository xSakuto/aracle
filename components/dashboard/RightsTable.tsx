"use client";

import { useDeferredValue, useMemo, useState, useTransition } from "react";
import { FilterTabs, NoMatch, SearchField, Toolbar } from "@/components/dashboard/ui/ListTools";
import { Empty } from "@/components/dashboard/ui/Page";
import { num } from "@/lib/dashboard/format";
import { AREA_LABELS, AREAS, effective, hasRights, LEVEL_LABELS, type Area, type Level, type Rights, type RightsChange, type RightsRow } from "@/lib/rechte";

// Grosse Server haben hunderte Mitglieder: nur einen Teil zeichnen, der Rest kommt auf Wunsch.
const STEP = 50;
type Filter = "alle" | "rechte";
type Draft = Record<string, Rights>;

export default function RightsTable({ rows, save }: { rows: RightsRow[]; save: (c: RightsChange[]) => Promise<{ ok: true } | { ok: false; message: string }> }) {
  const [filter, setFilter] = useState<Filter>("alle");
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(STEP);
  const [draft, setDraft] = useState<Draft>({});
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();
  const q = useDeferredValue(search).trim().toLowerCase();

  const list = useMemo(
    () => rows.filter((r) => (filter === "alle" || hasRights(r)) && (!q || r.name.toLowerCase().includes(q) || r.id.includes(q))),
    [rows, filter, q],
  );
  const changes = useMemo(
    () => Object.entries(draft).flatMap(([discord_id, r]) => (Object.entries(r) as [Area, Level][]).map(([area, level]) => ({ discord_id, area, level }))),
    [draft],
  );

  function set(row: RightsRow, area: Area, level: Level) {
    setMessage(null);
    setDraft((d) => {
      const mine = { ...d[row.id] };
      if ((row.rights[area] ?? "") === level) delete mine[area];
      else mine[area] = level;
      const next = { ...d, [row.id]: mine };
      if (!Object.keys(mine).length) delete next[row.id];
      return next;
    });
  }

  function submit() {
    start(async () => {
      try {
        const res = await save(changes);
        if (res.ok) setDraft({});
        setMessage(res.ok ? { tone: "ok", text: "Gespeichert. In etwa einer Minute gilt es überall." } : { tone: "error", text: res.message });
      } catch {
        setMessage({ tone: "error", text: "Keine Verbindung. Lade die Seite neu und prüfe, was gespeichert ist." });
      }
    });
  }

  if (!rows.length) return <Empty title="Noch keine Mitglieder">Sobald der Discord-Bot antwortet, erscheinen hier alle User.</Empty>;

  return (
    <div className="dash-card">
      <Toolbar
        filter={
          <FilterTabs
            label="Mitglieder filtern"
            value={filter}
            onChange={(f) => { setFilter(f); setShown(STEP); }}
            options={[
              { key: "alle", label: "Alle", count: rows.length },
              { key: "rechte", label: "Mit Rechten", count: rows.filter(hasRights).length },
            ]}
          />
        }
      >
        <SearchField id="rights-search" label="Name oder ID suchen" value={search} onChange={(v) => { setSearch(v); setShown(STEP); }} />
      </Toolbar>

      {list.length === 0 ? (
        <NoMatch onReset={() => { setSearch(""); setFilter("alle"); }} />
      ) : (
        <ul>
          <li aria-hidden className="grid grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))] gap-3 border-b border-line px-5 py-2.5 text-[0.8125rem] text-muted max-lg:hidden">
            <span>Person</span>
            {AREAS.map((a) => <span key={a}>{AREA_LABELS[a]}</span>)}
          </li>
          {list.slice(0, shown).map((r) => {
            const now = { ...r.rights, ...draft[r.id] };
            return (
              <li key={r.id} className="grid grid-cols-2 items-center gap-3 border-b border-line px-5 py-3 last:border-b-0 sm:grid-cols-4 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]">
                <div className="col-span-full flex min-w-0 items-center gap-3 lg:col-span-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.avatar} alt="" width={32} height={32} loading="lazy" decoding="async" className="h-8 w-8 shrink-0 rounded-full bg-raised object-cover" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{r.name}</p>
                    <p className="truncate text-[0.8125rem] text-muted">{r.note}</p>
                  </div>
                </div>
                {r.owner ? (
                  <p className="col-span-full text-muted lg:col-span-4">Inhaber, darf immer alles</p>
                ) : (
                  AREAS.map((a) => {
                    const own = now[a] ?? "";
                    const real = effective(now, a);
                    const changed = draft[r.id]?.[a] !== undefined;
                    return (
                      <label key={a} className="min-w-0">
                        <span className="mb-1 block text-[0.8125rem] text-muted lg:sr-only">{AREA_LABELS[a]}<span className="sr-only"> für {r.name}</span></span>
                        <select
                          value={own}
                          disabled={pending}
                          onChange={(e) => set(r, a, e.target.value as Level)}
                          className={`dash-input w-full ${real ? "font-medium text-ink" : "text-muted"}`}
                          style={changed ? { borderColor: "var(--color-aqua)" } : undefined}
                        >
                          {/* Geerbtes Recht steht direkt im Feld, damit niemand «Kein Recht» liest, wo «Überall» gilt */}
                          <option value="">{real && !own ? `Auch ${LEVEL_LABELS[real]}` : LEVEL_LABELS[""]}</option>
                          <option value="mod">{own === "mod" && real === "admin" ? "Auch Admin" : LEVEL_LABELS.mod}</option>
                          <option value="admin">{LEVEL_LABELS.admin}</option>
                        </select>
                        {real && r.unlinked?.includes(a) && <span className="mt-1 block text-[0.8125rem] text-muted">{a === "ttt" ? "Steam" : "Minecraft"} nicht verknüpft</span>}
                      </label>
                    );
                  })
                )}
              </li>
            );
          })}
        </ul>
      )}
      {list.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + STEP * 2)} className="dash-btn-quiet m-5">Weitere anzeigen ({num(list.length - shown)})</button>
      )}

      <div className={changes.length || message ? "sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-raised px-5 py-3" : "sr-only"}>
        <p aria-live="polite" className={message?.tone === "error" ? "text-danger" : ""}>
          {message?.text ?? (changes.length ? `${changes.length} ${changes.length === 1 ? "Änderung" : "Änderungen"}, noch nicht gespeichert` : "")}
        </p>
        {changes.length > 0 && (
          <div className="flex gap-2">
            <button type="button" disabled={pending} onClick={() => { setDraft({}); setMessage(null); }} className="dash-btn-quiet">Verwerfen</button>
            <button type="button" disabled={pending} onClick={submit} className="dash-btn">{pending ? "Speichert" : "Speichern"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
