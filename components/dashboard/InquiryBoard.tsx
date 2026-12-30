"use client";

import { memo, useCallback, useDeferredValue, useMemo, useOptimistic, useState, useTransition, type ReactNode } from "react";
import { archiveInquiry, assignInquiry, restoreInquiry, unassignInquiry, updateInquiryNote, type InquiryResult } from "@/app/dashboard/anfragen/actions";
import Avatar from "@/components/dashboard/ui/Avatar";
import Icon from "@/components/dashboard/ui/Icon";
import { FilterTabs, NoMatch, SearchField, Toolbar } from "@/components/dashboard/ui/ListTools";
import { BUDGETS, PROJECT_TYPES, budgetLabel, typeLabel } from "@/data/inquiry";
import { date, dateShort, dateTime } from "@/lib/dashboard/format";

export type InquiryRow = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  company: string | null;
  project_type: string;
  description: string;
  budget: string | null;
  status: "neu" | "in_bearbeitung" | "archiviert";
  assigned_to: string | null;
  note: string;
};

export type Assignee = { id: string; name: string; photo: string | null; accent: string };

export type InquiryEvent = {
  inquiry_id: string;
  actor_name: string;
  action: "zugewiesen" | "in_inbox" | "archiviert" | "wiederhergestellt" | "notiz";
  detail: string;
  created_at: string;
};

const eventText = (e: InquiryEvent) => {
  switch (e.action) {
    case "zugewiesen":
      return `${e.actor_name} hat ${e.detail || "jemandem"} zugewiesen`;
    case "in_inbox":
      return `${e.actor_name} hat in die Inbox zurückgelegt`;
    case "archiviert":
      return `${e.actor_name} hat archiviert`;
    case "wiederhergestellt":
      return `${e.actor_name} hat aus dem Archiv geholt`;
    case "notiz":
      return `${e.actor_name} hat die Notiz bearbeitet`;
    default:
      return e.actor_name;
  }
};

/** Alles, was eine Karte auslösen kann. Bleibt über die Lebensdauer des Boards gleich. */
interface Moves {
  assign: (id: string, personId: string) => void;
  unassign: (id: string) => void;
  archive: (id: string) => void;
  restore: (id: string, hadAssignee: boolean) => void;
  note: (id: string, note: string) => Promise<InquiryResult>;
  drag: (id: string | null) => void;
}

const ARCHIVE_STEP = 15;
const NO_EVENTS: InquiryEvent[] = [];

// Management-Board für Anfragen. Offenes steht als zwei Spalten nebeneinander, Erledigtes liegt
// in einer eigenen, kompakten Ansicht: Inbox → auf eine Person ziehen (oder per Auswahl
// zuweisen) → In Bearbeitung mit Notizfeld → Archivieren. Drag & Drop ist die
// schnelle Variante am Desktop, jede Aktion geht aber auch über einen Button,
// damit es am Handy und ohne Maus genauso funktioniert.
// Karten springen sofort an ihren neuen Platz. Lehnt der Server ab, springen sie zurück.
export default function InquiryBoard({ rows, assignees, events }: { rows: InquiryRow[]; assignees: Assignee[]; events: InquiryEvent[] }) {
  const [items, patchItem] = useOptimistic(rows, (state, p: { id: string; fields: Partial<InquiryRow> }) =>
    state.map((r) => (r.id === p.id ? { ...r, ...p.fields } : r)),
  );
  const [, startTransition] = useTransition();
  const [dragId, setDragId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [budget, setBudget] = useState("");
  const [view, setView] = useState<"offen" | "archiv">("offen");
  const [archiveShown, setArchiveShown] = useState(ARCHIVE_STEP);

  const run = useCallback(
    (id: string, fields: Partial<InquiryRow>, action: () => Promise<InquiryResult>) => {
      setError("");
      startTransition(async () => {
        patchItem({ id, fields });
        try {
          const res = await action();
          if (res.error) setError(res.error);
        } catch {
          setError("Keine Verbindung. Die Änderung wurde nicht gespeichert.");
        }
      });
    },
    [patchItem],
  );

  const moves = useMemo<Moves>(
    () => ({
      assign: (id, personId) => run(id, { assigned_to: personId, status: "in_bearbeitung" }, () => assignInquiry(id, personId)),
      unassign: (id) => run(id, { assigned_to: null, status: "neu" }, () => unassignInquiry(id)),
      archive: (id) => run(id, { status: "archiviert" }, () => archiveInquiry(id)),
      restore: (id, had) => run(id, { status: had ? "in_bearbeitung" : "neu" }, () => restoreInquiry(id, had)),
      note: updateInquiryNote,
      drag: setDragId,
    }),
    [run],
  );

  const eventsById = useMemo(() => {
    const map = new Map<string, InquiryEvent[]>();
    for (const e of events) {
      const list = map.get(e.inquiry_id);
      if (!list) map.set(e.inquiry_id, [e]);
      else if (list.length < 3) list.push(e);
    }
    return map;
  }, [events]);

  const q = useDeferredValue(search).trim().toLowerCase();
  const filtered = useMemo(
    () =>
      items.filter((r) => {
        if (type && r.project_type !== type) return false;
        if (budget && r.budget !== budget) return false;
        if (!q) return true;
        return [r.name, r.company ?? "", r.email, r.description].some((f) => f.toLowerCase().includes(q));
      }),
    [items, type, budget, q],
  );
  const open = filtered.filter((r) => r.status !== "archiviert").length;
  const filterActive = Boolean(q || type || budget);
  const reset = () => {
    setSearch("");
    setType("");
    setBudget("");
  };

  const inbox = filtered.filter((r) => r.status !== "archiviert" && !r.assigned_to);
  const inProgress = filtered.filter((r) => r.status !== "archiviert" && r.assigned_to);
  const archived = filtered.filter((r) => r.status === "archiviert");
  const known = new Set(assignees.map((a) => a.id));
  const unknown = inProgress.filter((r) => !known.has(r.assigned_to ?? ""));

  const dropHandlers = (onDrop: (id: string) => void) => ({
    onDragOver: (e: React.DragEvent) => e.preventDefault(),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      const id = e.dataTransfer.getData("text/plain") || dragId;
      if (id && items.some((r) => r.id === id)) onDrop(id);
      setDragId(null);
    },
  });

  const cards = (list: InquiryRow[]) =>
    list.map((r) => (
      <Card key={r.id} r={r} log={eventsById.get(r.id) ?? NO_EVENTS} assignees={assignees} moves={moves} dragging={dragId === r.id} />
    ));

  return (
    <>
      <div className="dash-card">
        <Toolbar
          filter={
            <FilterTabs
              label="Offen oder Archiv"
              value={view}
              onChange={setView}
              options={[
                { key: "offen", label: "Offen", count: open },
                { key: "archiv", label: "Archiv", count: filtered.length - open },
              ]}
            />
          }
        >
          <SearchField id="inq-search" label="Name, Firma, E-Mail oder Text" value={search} onChange={setSearch} className="sm:!w-72" />
          <div className="w-[calc(50%-0.25rem)] sm:w-44">
            <label className="sr-only" htmlFor="inq-type">Art</label>
            <select id="inq-type" value={type} onChange={(e) => setType(e.target.value)} className="dash-input">
              <option value="">Alle Arten</option>
              {PROJECT_TYPES.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </div>
          <div className="w-[calc(50%-0.25rem)] sm:w-44">
            <label className="sr-only" htmlFor="inq-budget">Budget</label>
            <select id="inq-budget" value={budget} onChange={(e) => setBudget(e.target.value)} className="dash-input">
              <option value="">Alle Budgets</option>
              {BUDGETS.map((b) => <option key={b.key} value={b.key}>{b.label}</option>)}
            </select>
          </div>
        </Toolbar>
        {filterActive && (
          <p className="dash-help flex min-h-10 items-center gap-4 px-5">
            <span aria-live="polite">{filtered.length} von {items.length} Anfragen</span>
            <button type="button" onClick={reset} className="dash-link min-h-8">Zurücksetzen</button>
          </p>
        )}
        {filtered.length === 0 && filterActive ? (
          <NoMatch onReset={reset} />
        ) : view === "archiv" ? (
          <Archive list={archived} shown={archiveShown} more={() => setArchiveShown((n) => n + ARCHIVE_STEP * 2)} log={eventsById} moves={moves} />
        ) : null}
      </div>

      <div aria-live="assertive">
        {error && <p className="mt-5 border-l-2 border-danger py-1 pl-4 text-danger">{error}</p>}
      </div>

      {view === "offen" && !(filterActive && filtered.length === 0) && (
        <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
          <Column title="Inbox" hint="Neu, noch niemandem zugewiesen." count={inbox.length} zone={dropHandlers(moves.unassign)} active={Boolean(dragId)}>
            {inbox.length === 0 && <li className="text-muted">Nichts Offenes.</li>}
            {cards(inbox)}
          </Column>

          <Column title="In Bearbeitung" hint="Karte auf eine Person ziehen, um sie zuzuweisen." count={inProgress.length}>
            <li className="flex flex-wrap gap-2">
              {assignees.map((a) => (
                <span
                  key={a.id}
                  {...dropHandlers((id) => moves.assign(id, a.id))}
                  className={`flex items-center gap-2 rounded-full border border-dashed py-1 pl-1 pr-3 text-sm transition-colors ${
                    dragId ? "border-aqua bg-aqua/5 text-ink" : "border-line text-muted"
                  }`}
                >
                  <Avatar name={a.name} photo={a.photo} accent={a.accent} size={24} />
                  {a.name}
                </span>
              ))}
            </li>
            {inProgress.length === 0 && <li className="text-muted">Niemand arbeitet gerade an etwas.</li>}
            {assignees.map((a) => {
              const list = inProgress.filter((r) => r.assigned_to === a.id);
              return list.length > 0 && <Group key={a.id} label={a.name}>{cards(list)}</Group>;
            })}
            {unknown.length > 0 && <Group label="Unbekannt zugewiesen">{cards(unknown)}</Group>}
          </Column>

        </div>
      )}

      {/* Beim Ziehen erscheint unten die Ablage fürs Archiv */}
      {dragId && items.find((r) => r.id === dragId)?.status !== "archiviert" && (
        <div {...dropHandlers(moves.archive)} className="fixed inset-x-4 bottom-4 z-20 mx-auto grid h-20 max-w-[30rem] place-items-center rounded-[10px] border border-dashed border-aqua bg-raised text-sm">
          Hier ablegen zum Archivieren
        </div>
      )}
    </>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <li>
      <p className="mb-2 text-sm text-muted">{label}</p>
      <ul className="flex flex-col gap-3">{children}</ul>
    </li>
  );
}

function Column({
  title,
  hint,
  count,
  zone,
  active = false,
  children,
}: {
  title: string;
  hint: string;
  count: number;
  zone?: { onDragOver: (e: React.DragEvent) => void; onDrop: (e: React.DragEvent) => void };
  /** Gerade wird etwas gezogen und darf hier abgelegt werden */
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <section {...zone} aria-label={title} className={`dash-block transition-colors ${active ? "!border-aqua" : ""}`}>
      <div className="dash-block-head">
        <h2 className="dash-h2 shrink-0">
          {title}
          <span className="nums ml-2.5 font-normal text-muted">{count}</span>
        </h2>
        <p className="dash-help truncate">{hint}</p>
      </div>
      <ul className="flex min-h-24 flex-col gap-3 p-4">{children}</ul>
    </section>
  );
}

// Eigene, gemerkte Komponente ausserhalb des Boards: Tippen in der Suche oder Ziehen
// rendert nur die betroffenen Karten, und angefangene Notizen gehen nicht verloren.
const Card = memo(function Card({
  r,
  log,
  assignees,
  moves,
  dragging,
}: {
  r: InquiryRow;
  log: InquiryEvent[];
  assignees: Assignee[];
  moves: Moves;
  dragging: boolean;
}) {
  const [open, setOpen] = useState(false);
  const long = r.description.length > 260 || r.description.split("\n").length > 5;

  return (
    <li
      draggable
      onDragStart={(e) => {
        // Text in der Notiz markieren soll keine Karte ziehen
        if (e.target !== e.currentTarget) return;
        e.dataTransfer.setData("text/plain", r.id);
        e.dataTransfer.effectAllowed = "move";
        moves.drag(r.id);
      }}
      onDragEnd={() => moves.drag(null)}
      className={`dash-panel cursor-grab !bg-bg transition-opacity active:cursor-grabbing ${dragging ? "opacity-40" : ""}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="font-sans text-base font-medium tracking-normal">
          {r.name}
          {r.company && <span className="ml-2 font-normal text-muted">{r.company}</span>}
        </h3>
        <time dateTime={r.created_at} className="nums text-[0.8125rem] text-muted">{dateTime(r.created_at)}</time>
      </div>
      <a href={`mailto:${r.email}`} className="break-all text-aqua underline decoration-1 decoration-current/40 underline-offset-4 hover:decoration-current active:opacity-70">{r.email}</a>
      <p className="mt-2.5 flex flex-wrap gap-1.5 text-[0.8125rem]">
        <span className="dash-tag">{typeLabel(r.project_type)}</span>
        <span className="dash-tag">Budget: {budgetLabel(r.budget)}</span>
      </p>
      <p className={`mt-3 whitespace-pre-line break-words ${long && !open ? "line-clamp-5" : ""}`}>{r.description}</p>
      {long && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="dash-link mt-1 min-h-8 text-sm">
          {open ? "Weniger anzeigen" : "Ganz lesen"}
        </button>
      )}

      {r.status === "in_bearbeitung" && <Note r={r} save={moves.note} />}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1 basis-40">
              <label className="sr-only" htmlFor={`assign-${r.id}`}>{r.name} zuweisen</label>
              <select
                id={`assign-${r.id}`}
                value={r.assigned_to ?? ""}
                onChange={(e) => (e.target.value ? moves.assign(r.id, e.target.value) : moves.unassign(r.id))}
                className="dash-input"
              >
                <option value="">Nicht zugewiesen</option>
                {assignees.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
        </div>
        <button type="button" onClick={() => moves.archive(r.id)} className="dash-btn-quiet">Archivieren</button>
      </div>

      <Log entries={log} />
    </li>
  );
});

function Log({ entries }: { entries: InquiryEvent[] }) {
  if (!entries.length) return null;
  return (
    <ul className="mt-4 flex flex-col gap-1 text-[0.8125rem] text-muted">
      {entries.map((e) => (
        <li key={`${e.created_at}-${e.action}`}>{eventText(e)}, {dateShort(e.created_at)}</li>
      ))}
    </ul>
  );
}

/** Erledigtes als Liste. Eine Zeile pro Anfrage, der Rest klappt auf. */
function Archive({ list, shown, more, log, moves }: { list: InquiryRow[]; shown: number; more: () => void; log: Map<string, InquiryEvent[]>; moves: Moves }) {
  if (!list.length) return <p className="px-5 py-10 text-center text-muted">Noch nichts archiviert.</p>;
  return (
    <div style={{ ["--cols" as string]: "minmax(0,1.4fr) minmax(0,1fr) 11rem 8rem 1rem" }}>
      <div aria-hidden className="dash-list-head">
        <span>Von</span><span>Art</span><span>Budget</span><span>Eingegangen</span>
      </div>
      <ul className="dash-rows">
        {list.slice(0, shown).map((r) => (
          <li key={r.id}>
            <details className="group">
              <summary className="dash-line cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    {r.name}
                    {r.company && <span className="ml-2 text-muted">{r.company}</span>}
                  </span>
                  <span className="dash-sub nums mt-0.5 block truncate text-sm text-muted">{typeLabel(r.project_type)}, {date(r.created_at)}</span>
                </span>
                <span className="dash-cell text-sm text-muted">{typeLabel(r.project_type)}</span>
                <span className="dash-cell nums text-sm text-muted">{budgetLabel(r.budget)}</span>
                <span className="dash-cell nums text-sm text-muted">{date(r.created_at)}</span>
                <Icon name="chevron" className="h-4 w-4 text-muted transition-transform group-open:rotate-90" />
              </summary>
              <div className="max-w-[46rem] px-5 pb-5 pt-1">
                <a href={`mailto:${r.email}`} className="break-all text-aqua underline decoration-1 decoration-current/40 underline-offset-4 hover:decoration-current active:opacity-70">{r.email}</a>
                <p className="mt-3 whitespace-pre-line break-words">{r.description}</p>
                {r.note && <p className="mt-3 whitespace-pre-line break-words text-muted">Notiz: {r.note}</p>}
                <button type="button" onClick={() => moves.restore(r.id, Boolean(r.assigned_to))} className="dash-btn-quiet mt-4">
                  {r.assigned_to ? "Wieder aufnehmen" : "Zurück in die Inbox"}
                </button>
                <Log entries={log.get(r.id) ?? NO_EVENTS} />
              </div>
            </details>
          </li>
        ))}
      </ul>
      {list.length > shown && (
        <button type="button" onClick={more} className="dash-btn-quiet m-5">Weitere anzeigen ({list.length - shown})</button>
      )}
    </div>
  );
}

/** Notiz speichert beim Verlassen des Felds und sagt, ob es geklappt hat. */
function Note({ r, save }: { r: InquiryRow; save: Moves["note"] }) {
  const [text, setText] = useState(r.note);
  const [saved, setSaved] = useState(r.note);
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  async function store() {
    if (text === saved) return;
    setState("saving");
    try {
      const res = await save(r.id, text);
      if (res.error) throw new Error(res.error);
      setSaved(text);
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={`note-${r.id}`} className="dash-label">Notiz</label>
        <span aria-live="polite" className={`text-[0.8125rem] ${state === "error" ? "text-danger" : "text-muted"}`}>
          {state === "saving" ? "Speichert…" : state === "error" ? "Nicht gespeichert" : text !== saved ? "Speichert beim Verlassen" : state === "done" ? "Gespeichert" : ""}
        </span>
      </div>
      <textarea
        id={`note-${r.id}`}
        value={text}
        maxLength={2000}
        onChange={(e) => setText(e.target.value)}
        onBlur={store}
        placeholder="Stand, nächste Schritte, Absprachen…"
        className="dash-input !min-h-20"
      />
    </div>
  );
}
