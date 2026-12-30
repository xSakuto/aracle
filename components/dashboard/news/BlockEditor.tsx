"use client";

import { useState } from "react";
import { ImageField, pastedImage, RichArea, uploadNewsImage } from "@/components/dashboard/news/fields";
import Icon from "@/components/dashboard/ui/Icon";
import {
  BLOCK_KINDS,
  blockSpec,
  copyBlock,
  FRAME,
  isFilled,
  newBlock,
  newItem,
  plainText,
  type Block,
  type BlockKind,
  type Field,
  type Values,
} from "@/data/news-article";

export type ProjectOption = { slug: string; title: string };
type SetBlocks = (fn: (list: Block[]) => Block[]) => void;
interface Shared {
  projects: ProjectOption[];
  onBusy: (n: 1 | -1) => void;
}

// Startpunkte, damit niemand vor einer leeren Seite sitzt. Leere Bausteine erscheinen nicht.
const STARTS: { label: string; hint: string; kinds: BlockKind[] }[] = [
  { label: "Blogbeitrag", hint: "Text, Bild, Zitat, Knopf", kinds: ["text", "bild", "text", "zitat", "links"] },
  { label: "Changelog", hint: "Text, Änderungen, Hinweis, Download", kinds: ["text", "changelog", "hinweis", "links"] },
  { label: "Neues Video", hint: "Video, Text, Knopf", kinds: ["video", "text", "links"] },
  { label: "Fotostrecke", hint: "Text, Galerie, Text", kinds: ["text", "galerie", "text"] },
];

export default function BlockEditor({ blocks, setBlocks, message, ...shared }: Shared & { blocks: Block[]; setBlocks: SetBlocks; message: string }) {
  // Stelle, an der gerade ein Baustein eingefügt wird
  const [adding, setAdding] = useState<number | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  // Ein langer Artikel öffnet sich zugeklappt, neue Bausteine sind offen
  const [folded] = useState(() => new Set(blocks.length > 3 ? blocks.map((b) => b.id) : []));
  const [removed, setRemoved] = useState<{ block: Block; at: number } | null>(null);

  const add = (kind: BlockKind) => {
    const at = adding ?? blocks.length;
    setBlocks((l) => [...l.slice(0, at), newBlock(kind), ...l.slice(at)]);
    setAdding(null);
  };
  const move = (id: string, to: number) =>
    setBlocks((l) => {
      const from = l.findIndex((b) => b.id === id);
      if (from < 0 || to < 0 || to >= l.length) return l;
      const next = [...l];
      next.splice(to, 0, ...next.splice(from, 1));
      return next;
    });

  if (!blocks.length && adding === null)
    return (
      <div className="dash-card p-5">
        <h2 className="dash-h2">Womit fängst du an?</h2>
        <p className="dash-help mt-1">Ohne Bausteine zeigt die Webseite den Text aus der Nachricht. Mit Bausteinen wird daraus ein richtiger Artikel.</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {message.trim() && (
            <button type="button" onClick={() => setBlocks(() => [newBlock("text", { text: message })])} className="dash-pick">
              <span>Text aus der Nachricht</span><span>Übernimmt ihn als ersten Baustein</span>
            </button>
          )}
          {STARTS.map((s) => (
            <button key={s.label} type="button" onClick={() => setBlocks(() => s.kinds.map((k) => newBlock(k)))} className="dash-pick">
              <span>{s.label}</span><span>{s.hint}</span>
            </button>
          ))}
          <button type="button" onClick={() => setAdding(0)} className="dash-pick"><span>Selbst zusammenstellen</span><span>Einzelne Bausteine wählen</span></button>
        </div>
        {removed && <Undo block={removed.block} onUndo={() => { setBlocks(() => [removed.block]); setRemoved(null); }} />}
      </div>
    );

  return (
    <div className="flex flex-col gap-3">
      {adding === 0 && <Picker onPick={add} onClose={() => setAdding(null)} />}
      {blocks.map((b, i) => (
        <div
          key={b.id}
          onDragOver={(e) => drag && e.preventDefault()}
          onDrop={(e) => {
            if (!drag) return;
            e.preventDefault();
            move(drag, i);
            setDrag(null);
          }}
          className="flex flex-col gap-3"
        >
          <Card
            b={b}
            first={i === 0}
            last={i === blocks.length - 1}
            folded={folded.has(b.id)}
            dragging={drag === b.id}
            setBlocks={setBlocks}
            onDrag={setDrag}
            onMove={(d) => move(b.id, i + d)}
            onInsert={() => setAdding(i + 1)}
            onRemove={() => {
              setRemoved({ block: b, at: i });
              setBlocks((l) => l.filter((x) => x.id !== b.id));
            }}
            {...shared}
          />
          {adding === i + 1 && <Picker onPick={add} onClose={() => setAdding(null)} />}
        </div>
      ))}
      {removed && (
        <Undo
          block={removed.block}
          onUndo={() => {
            setBlocks((l) => [...l.slice(0, removed.at), removed.block, ...l.slice(removed.at)]);
            setRemoved(null);
          }}
        />
      )}
      {adding === null && (
        <button type="button" onClick={() => setAdding(blocks.length)} className="dash-btn-quiet self-start">Baustein hinzufügen</button>
      )}
    </div>
  );
}

const Undo = ({ block, onUndo }: { block: Block; onUndo: () => void }) => (
  <p role="status" className="dash-help mt-2 flex items-center gap-4">
    Baustein «{blockSpec(block.kind).label}» entfernt.
    <button type="button" onClick={onUndo} className="dash-link min-h-8">Rückgängig</button>
  </p>
);

function Picker({ onPick, onClose }: { onPick: (k: BlockKind) => void; onClose: () => void }) {
  return (
    <div className="dash-card p-4" role="group" aria-label="Baustein wählen">
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="dash-h2">Was kommt hier hin?</p>
        <button type="button" onClick={onClose} className="dash-link min-h-8 text-sm">Abbrechen</button>
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {BLOCK_KINDS.map((k, i) => (
          <button key={k} type="button" autoFocus={i === 0} onClick={() => onPick(k)} className="dash-pick">
            <span>{blockSpec(k).label}</span><span>{blockSpec(k).hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Card({ b, first, last, folded, dragging, setBlocks, onDrag, onMove, onInsert, onRemove, projects, onBusy }: Shared & {
  b: Block;
  first: boolean;
  last: boolean;
  folded: boolean;
  dragging: boolean;
  setBlocks: SetBlocks;
  onDrag: (id: string | null) => void;
  onMove: (by: 1 | -1) => void;
  onInsert: () => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(!folded);
  const spec = blockSpec(b.kind);
  const patch = (fn: (b: Block) => Block) => setBlocks((l) => l.map((x) => (x.id === b.id ? fn(x) : x)));
  const set = (key: string, value: string) => patch((x) => ({ ...x, v: { ...x.v, [key]: value } }));
  const setItems = (fn: (items: Values[]) => Values[]) => patch((x) => ({ ...x, items: fn(x.items) }));
  const summary = plainText(b.v.text || b.v.titel || b.items[0]?.text || b.items[0]?.titel || b.v.caption || "").slice(0, 80);

  // Ein Bild, das in einen Text eingefügt wird, kommt als eigener Baustein darunter
  async function pasteImage(e: React.ClipboardEvent) {
    const file = b.kind === "text" ? pastedImage(e) : null;
    if (!file) return;
    e.preventDefault();
    e.stopPropagation();
    onBusy(1);
    try {
      const url = await uploadNewsImage(file);
      setBlocks((l) => {
        const i = l.findIndex((x) => x.id === b.id);
        return [...l.slice(0, i + 1), newBlock("bild", { url }), ...l.slice(i + 1)];
      });
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Hochladen fehlgeschlagen.");
    } finally {
      onBusy(-1);
    }
  }

  const fields = (list: readonly Field[], v: Values, change: (key: string, value: string) => void, base: string) =>
    list.map((f) => <Input key={f.key} f={f} id={`${base}-${f.key}`} value={v[f.key] ?? ""} onChange={(x) => change(f.key, x)} projects={projects} onBusy={onBusy} />);

  return (
    <section aria-label={spec.label} onPaste={pasteImage} className={`dash-block transition-opacity ${dragging ? "opacity-40" : ""}`}>
      <div className="dash-block-head !gap-2 !px-2.5">
        <span
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData("text/plain", b.id);
            e.dataTransfer.effectAllowed = "move";
            onDrag(b.id);
          }}
          onDragEnd={() => onDrag(null)}
          title="Zum Verschieben ziehen"
          className="grid h-9 w-7 shrink-0 cursor-grab place-items-center text-muted transition-colors hover:text-ink active:cursor-grabbing max-sm:hidden"
        >
          <Icon name="grip" />
        </span>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-9 min-w-0 flex-1 items-center gap-2.5 text-left transition-opacity active:opacity-70">
          <Icon name="chevron" className={`h-4 w-4 text-muted transition-transform ${open ? "rotate-90" : ""}`} />
          <span className="dash-h2 shrink-0">{spec.label}</span>
          <span className="truncate text-sm text-muted">{open ? "" : summary || (isFilled(b) ? "" : "Noch leer")}</span>
        </button>
        <div className="flex shrink-0">
          <button type="button" disabled={first} onClick={() => onMove(-1)} aria-label="Nach oben" title="Nach oben" className="dash-tool"><Icon name="up" /></button>
          <button type="button" disabled={last} onClick={() => onMove(1)} aria-label="Nach unten" title="Nach unten" className="dash-tool"><Icon name="down" /></button>
          <button type="button" onClick={onInsert} aria-label="Darunter einfügen" title="Darunter einfügen" className="dash-tool"><Icon name="plus" /></button>
          <button
            type="button"
            onClick={() => setBlocks((l) => l.flatMap((x) => (x.id === b.id ? [x, copyBlock(x)] : [x])))}
            aria-label="Duplizieren"
            title="Duplizieren"
            className="dash-tool max-sm:!hidden"
          >
            <Icon name="copy" />
          </button>
          <button type="button" onClick={onRemove} aria-label="Entfernen" title="Entfernen" className="dash-tool hover:!text-danger"><Icon name="trash" /></button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-4 p-4">
          {fields(spec.fields.filter((f) => f.type !== "select"), b.v, set, b.id)}

          {spec.item && (
            <ol className="flex flex-col gap-3">
              {b.items.map((it, n) => (
                <li key={n} className="rounded-[var(--radius)] border border-line bg-bg p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="nums text-[0.8125rem] text-muted">{spec.item!.label} {n + 1}</span>
                    <span className="flex">
                      <button type="button" disabled={n === 0} onClick={() => setItems((l) => swap(l, n, n - 1))} aria-label={`${spec.item!.label} ${n + 1} nach oben`} className="dash-tool"><Icon name="up" /></button>
                      <button type="button" disabled={n === b.items.length - 1} onClick={() => setItems((l) => swap(l, n, n + 1))} aria-label={`${spec.item!.label} ${n + 1} nach unten`} className="dash-tool"><Icon name="down" /></button>
                      <button type="button" onClick={() => setItems((l) => l.filter((_, j) => j !== n))} aria-label={`${spec.item!.label} ${n + 1} entfernen`} className="dash-tool hover:!text-danger"><Icon name="trash" /></button>
                    </span>
                  </div>
                  <div className={`grid gap-3 ${spec.item!.fields.length > 1 && !spec.item!.fields.some((f) => f.type === "image" || f.type === "rich") ? "sm:grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]" : ""}`}>
                    {fields(spec.item!.fields, it, (key, value) => setItems((l) => l.map((x, j) => (j === n ? { ...x, [key]: value } : x))), `${b.id}-${n}`)}
                  </div>
                </li>
              ))}
              {b.items.length < spec.item.max && (
                <li><button type="button" onClick={() => setItems((l) => [...l, newItem(b.kind)])} className="dash-btn-quiet">{spec.item.label} hinzufügen</button></li>
              )}
            </ol>
          )}

          <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
            {fields([...spec.fields.filter((f) => f.type === "select"), ...FRAME], b.v, set, b.id)}
          </div>
        </div>
      )}
    </section>
  );
}

const swap = (l: Values[], a: number, b: number) => l.map((x, i) => (i === a ? l[b] : i === b ? l[a] : x));

function Input({ f, id, value, onChange, projects, onBusy }: Shared & { f: Field; id: string; value: string; onChange: (v: string) => void }) {
  if (f.type === "image") return <ImageField label={f.label} value={value} onChange={onChange} onBusy={onBusy} />;
  if (f.type === "rich") return <RichArea id={id} label={f.label} value={value} onChange={onChange} max={f.max} rows={(f.max ?? 0) > 5000 ? 10 : 4} placeholder={f.placeholder} />;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="dash-label">{f.label}</label>
      {f.type === "select" || f.type === "project" ? (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className="dash-input">
          {f.type === "project" && <option value="">Projekt wählen…</option>}
          {f.type === "project"
            ? projects.map((p) => <option key={p.slug} value={p.slug}>{p.title}</option>)
            : f.options!.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
      ) : f.type === "code" ? (
        <textarea id={id} rows={6} maxLength={f.max} spellCheck={false} value={value} onChange={(e) => onChange(e.target.value)} className="dash-input font-mono !text-[0.8125rem]" />
      ) : (
        <input
          id={id}
          data-rich={f.type === "line" || undefined}
          inputMode={f.type === "url" ? "url" : undefined}
          maxLength={f.max ?? 500}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={f.placeholder}
          autoComplete="off"
          className="dash-input"
        />
      )}
    </div>
  );
}
