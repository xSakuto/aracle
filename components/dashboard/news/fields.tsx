"use client";

import { useId, useRef, useState, type ReactNode } from "react";

// Felder des News-Editors: Bild mit Hochladen, Text mit Formatierung, Auswahl.

const IMAGE_TYPES = /^image\/(jpeg|png|webp|gif)$/;
const MAX_IMAGE = 8 * 1024 * 1024;

/** Lädt ein Bild in den Speicher "news" und gibt seine Adresse zurück. */
export async function uploadNewsImage(file: File): Promise<string> {
  if (!IMAGE_TYPES.test(file.type)) throw new Error("Bitte ein Bild wählen (JPG, PNG, WebP oder GIF).");
  if (file.size > MAX_IMAGE) throw new Error("Das Bild ist grösser als 8 MB.");
  const ext = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
  const path = `${new Date().getFullYear()}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { createBrowserSupabase } = await import("@/lib/supabase/browser");
  const supabase = createBrowserSupabase();
  const { error } = await supabase.storage.from("news").upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
  if (error) throw new Error(`Hochladen fehlgeschlagen: ${error.message}`);
  return supabase.storage.from("news").getPublicUrl(path).data.publicUrl;
}

/** Bild in der Zwischenablage, falls kein Text dabei ist */
export function pastedImage(e: React.ClipboardEvent) {
  const file = Array.from(e.clipboardData.files).find((f) => f.type.startsWith("image/"));
  return file && !e.clipboardData.getData("text/plain") ? file : null;
}

export function ImageField({ label, value, onChange, onBusy, help, upload = uploadNewsImage }: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** +1 beim Start, -1 am Ende: solange etwas lädt, bleibt Speichern gesperrt */
  onBusy: (n: 1 | -1) => void;
  help?: string;
  /** Lädt die Datei hoch und gibt ihre Adresse zurück */
  upload?: (file: File) => Promise<string>;
}) {
  const id = useId();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);

  async function take(f: File | undefined) {
    if (!f || busy) return;
    setError("");
    setBusy(true);
    onBusy(1);
    try {
      onChange(await upload(f));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Hochladen fehlgeschlagen.");
    } finally {
      setBusy(false);
      onBusy(-1);
    }
  }

  return (
    <div
      onPaste={(e) => {
        const f = pastedImage(e);
        if (!f) return;
        e.preventDefault();
        e.stopPropagation();
        void take(f);
      }}
    >
      <label htmlFor={id} className="dash-label">{label}</label>
      <div
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          e.stopPropagation();
          setOver(false);
          void take(e.dataTransfer.files[0]);
        }}
        className={`flex items-center gap-3 rounded-[var(--radius)] border border-dashed p-2 transition-colors ${over ? "border-aqua bg-aqua/5" : "border-line"}`}
      >
        <button
          type="button"
          onClick={() => file.current?.click()}
          aria-label={value ? `${label}: anderes Bild hochladen` : `${label}: Bild hochladen`}
          className="grid h-16 w-24 shrink-0 place-items-center overflow-hidden rounded-[4px] bg-raised text-sm text-muted transition-colors hover:text-ink active:opacity-70"
        >
          {busy ? "Lädt…" : value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : "Hochladen"}
        </button>
        <div className="min-w-0 flex-1">
          <input
            id={id}
            type="text"
            inputMode="url"
            spellCheck={false}
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value.trim())}
            placeholder="Hierher ziehen, Strg + V oder https://"
            className="dash-input"
          />
        </div>
        {value && (
          <button type="button" onClick={() => onChange("")} className="dash-link min-h-10 shrink-0 px-2 text-sm">Entfernen</button>
        )}
        <input
          ref={file}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          hidden
          onChange={(e) => {
            void take(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {help && <p className="dash-help mt-1">{help}</p>}
      {error && <p role="alert" className="mt-1.5 text-sm text-danger">{error}</p>}
    </div>
  );
}

type TextEl = HTMLInputElement | HTMLTextAreaElement;

/** Setzt den Wert wie eine Eingabe von Hand, damit React die Änderung mitbekommt. */
function write(el: TextEl, value: string, from: number, to: number) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, value);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  requestAnimationFrame(() => {
    el.focus();
    el.setSelectionRange(from, to);
  });
}

export function insertAt(el: TextEl, text: string) {
  const [s, e] = [el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length];
  write(el, el.value.slice(0, s) + text + el.value.slice(e), s + text.length, s + text.length);
}

function wrap(el: TextEl, before: string, after: string, fallback: string) {
  const [s, e] = [el.selectionStart ?? 0, el.selectionEnd ?? 0];
  const sel = el.value.slice(s, e) || fallback;
  write(el, el.value.slice(0, s) + before + sel + after + el.value.slice(e), s + before.length, s + before.length + sel.length);
}

/** Setzt ein Zeichen vor jede markierte Zeile, oder nimmt es wieder weg */
function prefix(el: TextEl, mark: (i: number) => string) {
  const v = el.value;
  const start = v.lastIndexOf("\n", (el.selectionStart ?? 0) - 1) + 1;
  const next = v.indexOf("\n", el.selectionEnd ?? 0);
  const end = next === -1 ? v.length : next;
  const lines = v.slice(start, end).split("\n");
  const on = lines.every((l, i) => l.startsWith(mark(i)));
  const out = lines.map((l, i) => (on ? l.slice(mark(i).length) : mark(i) + l.replace(/^(#{1,3}|>|[-*]|\d+\.)\s+/, ""))).join("\n");
  write(el, v.slice(0, start) + out + v.slice(end), start, start + out.length);
}

const TOOLS: { label: string; show: ReactNode; run: (el: TextEl) => void }[] = [
  { label: "Fett", show: <b>F</b>, run: (el) => wrap(el, "**", "**", "fett") },
  { label: "Kursiv", show: <i>K</i>, run: (el) => wrap(el, "*", "*", "kursiv") },
  { label: "Code im Text", show: <code>{"<>"}</code>, run: (el) => wrap(el, "`", "`", "code") },
  { label: "Link", show: "Link", run: (el) => wrap(el, "[", "](https://)", "Text") },
  { label: "Titel", show: "Titel", run: (el) => prefix(el, () => "## ") },
  { label: "Kleiner Titel", show: <small>Titel</small>, run: (el) => prefix(el, () => "### ") },
  { label: "Liste", show: "Liste", run: (el) => prefix(el, () => "- ") },
  { label: "Nummerierte Liste", show: "1. 2. 3.", run: (el) => prefix(el, (i) => `${i + 1}. `) },
  { label: "Einrücken als Zitat", show: "Zitat", run: (el) => prefix(el, () => "> ") },
];

/** Mehrzeiliger Text mit Formatleiste. data-rich merkt sich der Editor für die Emojis. */
export function RichArea({ id, label, value, onChange, max, rows = 6, placeholder, name, count }: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  max?: number;
  rows?: number;
  placeholder?: string;
  name?: string;
  count?: ReactNode;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  return (
    <div>
      <div className="mb-1 flex flex-wrap items-end justify-between gap-x-4">
        <label htmlFor={id} className="dash-label !mb-1">{label}</label>
        <div role="toolbar" aria-label={`${label} formatieren`} className="-mr-1 flex flex-wrap">
          {TOOLS.map((t) => (
            <button
              key={t.label}
              type="button"
              title={t.label}
              aria-label={t.label}
              // Die Markierung im Text bleibt erhalten
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => ref.current && t.run(ref.current)}
              className="min-h-8 min-w-8 rounded-[4px] px-2 text-[0.8125rem] text-muted transition-colors hover:bg-ink/8 hover:text-ink active:bg-ink/15"
            >
              {t.show}
            </button>
          ))}
        </div>
      </div>
      <textarea
        ref={ref}
        id={id}
        name={name}
        data-rich
        rows={rows}
        maxLength={max}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="dash-input !leading-relaxed"
      />
      {count}
    </div>
  );
}

/** Wenige Möglichkeiten nebeneinander, statt sie in einer Liste zu verstecken */
export function Choice({ label, value, options, onChange }: { label: string; value: string; options: readonly (readonly [string, string])[]; onChange: (v: string) => void }) {
  return (
    <div role="group" aria-label={label}>
      <p className="dash-label">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([k, text]) => (
          <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className="dash-choice">{text}</button>
        ))}
      </div>
    </div>
  );
}

export function Panel({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
  return (
    <section className="dash-block">
      <div className="dash-block-head">
        <h2 className="dash-h2 shrink-0">{title}</h2>
        {help && <p className="dash-help text-right">{help}</p>}
      </div>
      <div className="flex flex-col gap-5 p-5">{children}</div>
    </section>
  );
}
