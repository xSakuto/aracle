import { asHttpsUrl, topicOf } from "@/data/news";

// Der Artikel zu einer News: Gestaltung und Bausteine für die Webseite. Discord bekommt weiterhin
// Titel und Text der News. Ohne Artikel zeigt die Webseite den Discord-Text im selben Layout.
//
// BLOCKS beschreibt jeden Baustein an einer Stelle. Daraus entstehen die Felder im Editor
// und die Prüfung beim Speichern. Ein neuer Baustein braucht hier einen Eintrag und in
// components/news/Article.tsx seine Darstellung.

export type Option = readonly [value: string, label: string];
export interface Field {
  key: string;
  label: string;
  type: "line" | "rich" | "code" | "url" | "image" | "select" | "project";
  max?: number;
  options?: readonly Option[];
  placeholder?: string;
}
interface BlockSpec {
  label: string;
  hint: string;
  fields: readonly Field[];
  /** Wiederholbare Einträge, z.B. Bilder einer Galerie */
  item?: { label: string; max: number; fields: readonly Field[] };
  /** Startbreite, wenn der Baustein neu dazukommt */
  width?: string;
}

const image: Field = { key: "url", label: "Bild", type: "image" };
const alt: Field = { key: "alt", label: "Bildbeschreibung", type: "line", max: 200, placeholder: "Was ist zu sehen?" };
const caption: Field = { key: "caption", label: "Bildlegende", type: "line", max: 240 };

export const BLOCKS = {
  text: { label: "Text", hint: "Absätze, Titel, Listen", fields: [{ key: "text", label: "Text", type: "rich", max: 12000 }, { key: "spalten", label: "Spalten", type: "select", options: [["1", "Eine Spalte"], ["2", "Zwei Spalten"]] }] },
  bild: { label: "Bild", hint: "Mit Legende, auch randlos", width: "breit", fields: [image, alt, caption, { key: "format", label: "Format", type: "select", options: [["frei", "Wie das Bild"], ["breit", "16:9"], ["kino", "21:9"], ["quadrat", "Quadrat"], ["hoch", "Hochformat 4:5"]] }] },
  galerie: { label: "Galerie", hint: "Mehrere Bilder", width: "breit", fields: [{ key: "layout", label: "Anordnung", type: "select", options: [["raster", "Raster"], ["mosaik", "Mosaik, erstes Bild gross"], ["reihe", "Zum Durchwischen"]] }], item: { label: "Bild", max: 24, fields: [image, alt, caption] } },
  bildtext: { label: "Bild und Text", hint: "Nebeneinander", width: "breit", fields: [image, alt, { key: "text", label: "Text", type: "rich", max: 4000 }, { key: "seite", label: "Bild steht", type: "select", options: [["links", "Links"], ["rechts", "Rechts"]] }] },
  vergleich: { label: "Vorher und nachher", hint: "Zwei Bilder mit Schieber", width: "breit", fields: [{ key: "a", label: "Vorher", type: "image" }, { key: "b", label: "Nachher", type: "image" }, { key: "textA", label: "Beschriftung links", type: "line", max: 40, placeholder: "Vorher" }, { key: "textB", label: "Beschriftung rechts", type: "line", max: 40, placeholder: "Nachher" }] },
  video: { label: "YouTube-Video", hint: "Lädt erst beim Klick", width: "breit", fields: [{ key: "url", label: "YouTube-Link", type: "url", placeholder: "https://youtu.be/…" }, { key: "titel", label: "Titel", type: "line", max: 160 }, { key: "poster", label: "Vorschaubild", type: "image" }] },
  zitat: { label: "Zitat", hint: "Gross herausgestellt", fields: [{ key: "text", label: "Zitat", type: "rich", max: 800 }, { key: "name", label: "Von", type: "line", max: 120 }] },
  hinweis: { label: "Hinweis", hint: "Info, Warnung oder Erfolg", fields: [{ key: "art", label: "Art", type: "select", options: [["info", "Info"], ["wichtig", "Wichtig"], ["fertig", "Erledigt"]] }, { key: "titel", label: "Titel", type: "line", max: 120 }, { key: "text", label: "Text", type: "rich", max: 2000 }] },
  zahlen: { label: "Zahlen", hint: "Grosse Werte nebeneinander", width: "breit", fields: [], item: { label: "Zahl", max: 6, fields: [{ key: "wert", label: "Wert", type: "line", max: 24, placeholder: "1.21.4" }, { key: "text", label: "Beschriftung", type: "line", max: 80 }] } },
  changelog: { label: "Changelog", hint: "Neu, verbessert, behoben", fields: [{ key: "titel", label: "Titel oder Version", type: "line", max: 80 }], item: { label: "Änderung", max: 60, fields: [{ key: "art", label: "Art", type: "select", options: [["Neu", "Neu"], ["Verbessert", "Verbessert"], ["Behoben", "Behoben"], ["Entfernt", "Entfernt"]] }, { key: "text", label: "Was", type: "line", max: 300 }] } },
  schritte: { label: "Schritte", hint: "Anleitung oder Ablauf", fields: [], item: { label: "Schritt", max: 20, fields: [{ key: "titel", label: "Titel", type: "line", max: 140 }, { key: "text", label: "Text", type: "rich", max: 1500 }] } },
  fragen: { label: "Zum Aufklappen", hint: "Fragen oder Details", fields: [], item: { label: "Eintrag", max: 20, fields: [{ key: "titel", label: "Titel", type: "line", max: 200 }, { key: "text", label: "Text", type: "rich", max: 3000 }] } },
  links: { label: "Knöpfe", hint: "Links als Knopf", fields: [{ key: "lage", label: "Ausrichtung", type: "select", options: [["links", "Links"], ["mitte", "Mitte"]] }], item: { label: "Knopf", max: 6, fields: [{ key: "text", label: "Beschriftung", type: "line", max: 60 }, { key: "url", label: "Link", type: "url", placeholder: "https:// oder /projekte" }, { key: "art", label: "Aussehen", type: "select", options: [["voll", "Gefüllt"], ["leise", "Zurückhaltend"]] }] } },
  projekt: { label: "Projekt", hint: "Verweist auf eine Projektseite", width: "breit", fields: [{ key: "slug", label: "Projekt", type: "project" }] },
  code: { label: "Code", hint: "Befehle oder Konfiguration", fields: [{ key: "titel", label: "Beschriftung", type: "line", max: 80 }, { key: "text", label: "Code", type: "code", max: 6000 }] },
  trenner: { label: "Trenner", hint: "Linie, Berg oder Luft", fields: [{ key: "art", label: "Aussehen", type: "select", options: [["linie", "Linie"], ["berg", "Berglinie"], ["luft", "Nur Abstand"]] }] },
} as const satisfies Record<string, BlockSpec>;

export type BlockKind = keyof typeof BLOCKS;
export const blockSpec = (k: BlockKind): BlockSpec => BLOCKS[k];
export const BLOCK_KINDS = Object.keys(BLOCKS) as BlockKind[];

/** Gilt für jeden Baustein */
export const FRAME: readonly Field[] = [
  { key: "width", label: "Breite", type: "select", options: [["text", "Textbreite"], ["breit", "Breit"], ["voll", "Randlos"]] },
  { key: "tone", label: "Hintergrund", type: "select", options: [["ohne", "Ohne"], ["flaeche", "Fläche"], ["akzent", "Akzentfarbe"]] },
];

export type Values = Record<string, string>;
export interface Block {
  id: string;
  kind: BlockKind;
  v: Values;
  items: Values[];
}

// Gestaltung des ganzen Artikels
export const DESIGN = {
  kopf: { label: "Aufbau", options: [["bild", "Titel, dann Bild"], ["voll", "Titel im Bild"], ["geteilt", "Titel neben Bild"], ["text", "Nur Titel"]] },
  grund: { label: "Hintergrund", options: [["nacht", "Schwarz"], ["ton", "Leicht getönt"], ["firn", "Hell (Firn)"]] },
  schrift: { label: "Titelschrift", options: [["satoshi", "Satoshi"], ["helvetica", "Helvetica"]] },
  groesse: { label: "Titelgrösse", options: [["normal", "Normal"], ["gross", "Sehr gross"]] },
  lage: { label: "Ausrichtung", options: [["links", "Links"], ["mitte", "Mitte"]] },
  format: { label: "Format vom Titelbild", options: [["breit", "16:9"], ["kino", "21:9"], ["foto", "3:2"], ["frei", "Wie das Bild"]] },
  look: { label: "Look vom Titelbild", options: [["original", "Original"], ["sw", "Schwarzweiss"], ["dunkel", "Abgedunkelt"]] },
} as const;
export type DesignKey = keyof typeof DESIGN;

export const SWITCHES = {
  initiale: "Grosser Anfangsbuchstabe",
  autor: "Autor zeigen",
  lesezeit: "Lesezeit zeigen",
  signatur: "Signatur am Schluss zeigen",
  oben: "Auf /news zuoberst anheften",
} as const;
export type SwitchKey = keyof typeof SWITCHES;

export interface Article {
  lead: string;
  cover: string;
  coverAlt: string;
  /** Bildausschnitt in Prozent */
  x: number;
  y: number;
  /** Leer = Farbe vom Thema */
  farbe: string;
  design: Record<DesignKey, string>;
  an: Record<SwitchKey, boolean>;
  blocks: Block[];
}

export const EMPTY_ARTICLE: Article = {
  lead: "", cover: "", coverAlt: "", x: 50, y: 50, farbe: "",
  design: { kopf: "bild", grund: "nacht", schrift: "satoshi", groesse: "normal", lage: "links", format: "breit", look: "original" },
  an: { initiale: false, autor: true, lesezeit: true, signatur: true, oben: false },
  blocks: [],
};

const MAX_BLOCKS = 60;
let counter = 0;
const newId = () => `b${Date.now().toString(36)}${(counter++).toString(36)}`;

const emptyValues = (fields: readonly Field[]): Values =>
  Object.fromEntries(fields.map((f) => [f.key, f.type === "select" ? f.options![0][0] : ""]));
export const newItem = (kind: BlockKind): Values => emptyValues(blockSpec(kind).item?.fields ?? []);
export function newBlock(kind: BlockKind, v: Values = {}): Block {
  const spec = blockSpec(kind);
  return {
    id: newId(),
    kind,
    v: { ...emptyValues([...FRAME, ...spec.fields]), width: spec.width ?? "text", ...v },
    items: spec.item ? [newItem(kind)] : [],
  };
}
export const copyBlock = (b: Block): Block => ({ ...b, id: newId(), v: { ...b.v }, items: b.items.map((i) => ({ ...i })) });

// ─────────────────────────────────────────────
// Prüfung: aus Formular und Datenbank kommt nur durch, was oben beschrieben ist
// ─────────────────────────────────────────────

/** Bilder: https oder eine Datei der eigenen Seite */
export const asImage = (v: unknown) => {
  const s = String(v ?? "").trim();
  return asHttpsUrl(s) ?? (/^\/[\w][\w./-]*$/.test(s) ? s.slice(0, 500) : "");
};
/** Links: https, mailto oder eine eigene Unterseite */
export const asLink = (v: unknown) => {
  const s = String(v ?? "").trim().slice(0, 500);
  return /^https:\/\/\S+$/i.test(s) || /^mailto:[^\s?]+@[^\s?]+$/i.test(s) || /^\/(?![/\\])\S*$/.test(s) ? s : "";
};
export const asHex = (v: unknown) => (/^#[0-9a-f]{6}$/i.test(String(v)) ? String(v).toLowerCase() : "");

export const obj = (v: unknown): Record<string, unknown> => (v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
export const pick = (options: readonly Option[], v: unknown) => (options.some(([k]) => k === v) ? String(v) : options[0][0]);

function cleanField(f: Field, raw: unknown): string {
  if (f.type === "select") return pick(f.options!, raw);
  if (f.type === "image") return asImage(raw);
  if (f.type === "url") return asLink(raw);
  if (f.type === "project") return String(raw ?? "").replace(/[^\w-]/g, "").slice(0, 80);
  const s = typeof raw === "string" ? raw : "";
  return s.slice(0, f.max ?? 500);
}
const cleanValues = (fields: readonly Field[], raw: unknown): Values => {
  const r = obj(raw);
  return Object.fromEntries(fields.map((f) => [f.key, cleanField(f, r[f.key])]));
};
export const percent = (v: unknown) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Math.min(100, Math.max(0, Math.round(Number(v)))) : 50);

export function cleanArticle(raw: unknown): Article {
  const r = obj(raw);
  const design = obj(r.design);
  const an = obj(r.an);
  const seen = new Set<string>();
  return {
    lead: typeof r.lead === "string" ? r.lead.slice(0, 600) : "",
    cover: asImage(r.cover),
    coverAlt: typeof r.coverAlt === "string" ? r.coverAlt.slice(0, 200) : "",
    x: percent(r.x),
    y: percent(r.y),
    farbe: asHex(r.farbe),
    design: Object.fromEntries((Object.keys(DESIGN) as DesignKey[]).map((k) => [k, pick(DESIGN[k].options, design[k])])) as Article["design"],
    an: Object.fromEntries(
      (Object.keys(SWITCHES) as SwitchKey[]).map((k) => [k, typeof an[k] === "boolean" ? an[k] : EMPTY_ARTICLE.an[k]]),
    ) as Article["an"],
    blocks: (Array.isArray(r.blocks) ? r.blocks : [])
      .slice(0, MAX_BLOCKS)
      .map(obj)
      .filter((b) => typeof b.kind === "string" && Object.hasOwn(BLOCKS, b.kind))
      .map((b, i): Block => {
        const kind = b.kind as BlockKind;
        const spec = blockSpec(kind);
        let id = /^[\w-]{1,40}$/.test(String(b.id)) ? String(b.id) : `b${i}`;
        while (seen.has(id)) id += "x";
        seen.add(id);
        return {
          id,
          kind,
          v: cleanValues([...FRAME, ...spec.fields], b.v),
          items: spec.item && Array.isArray(b.items) ? b.items.slice(0, spec.item.max).map((it) => cleanValues(spec.item!.fields, it)) : [],
        };
      }),
  };
}

export const isDefault = (a: Article) => JSON.stringify(a) === JSON.stringify(EMPTY_ARTICLE);

/** Alle geschriebenen Texte umwandeln, z.B. :tools: zu Emojis. Links, Bilder und Code bleiben. */
export function mapTexts(a: Article, fn: (s: string) => string): Article {
  const map = (fields: readonly Field[], v: Values) =>
    Object.fromEntries(Object.entries(v).map(([k, s]) => [k, fields.some((f) => f.key === k && (f.type === "line" || f.type === "rich")) ? fn(s) : s]));
  return {
    ...a,
    lead: fn(a.lead),
    blocks: a.blocks.map((b) => {
      const spec = blockSpec(b.kind);
      return { ...b, v: map(spec.fields, b.v), items: b.items.map((i) => map(spec.item?.fields ?? [], i)) };
    }),
  };
}

const has = (s: string | undefined) => Boolean(s?.trim());
/** Leere Bausteine erscheinen nicht auf der Webseite */
export function isFilled(b: Block): boolean {
  if (b.kind === "trenner") return true;
  if (b.kind === "vergleich") return has(b.v.a) && has(b.v.b);
  if (b.kind === "video") return Boolean(youtubeId(b.v.url));
  if (b.kind === "links") return b.items.some((i) => has(i.text) && has(i.url));
  const fields = blockSpec(b.kind).fields.filter((f) => f.type !== "select" && f.key !== "alt");
  return fields.some((f) => has(b.v[f.key])) || b.items.some((i) => Object.keys(i).some((k) => !["art", "alt"].includes(k) && has(i[k])));
}

// ─────────────────────────────────────────────
// Kleine Helfer für Anzeige und Adressen
// ─────────────────────────────────────────────

export function youtubeId(url: string): string | null {
  const m = /^https:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/i.exec(url.trim());
  return m ? m[1] : null;
}

/** Text ohne Markdown und Emojis, für Anrisse, Adressen und Vorschauen */
export const plainText = (s: string) =>
  s
    .replace(/```[^\n]*\n?/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<a?:\w+:\d+>|<@&\w+>/g, "")
    .replace(/\p{Extended_Pictographic}[\u{FE0F}\u{200D}\u{1F3FB}-\u{1F3FF}]*/gu, "")
    .replace(/^\s*(#{1,3}|>|[-*]|\d+\.)\s+/gm, "")
    .replace(/[*`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

type Source = { title: string; body: string; article: Article | null };

/** Alles Geschriebene eines Beitrags am Stück */
function fullText({ body, article }: Source) {
  const blocks = (article?.blocks ?? []).filter(isFilled);
  if (!blocks.length) return body;
  return blocks
    .flatMap((b) => [b, ...b.items.map((v) => ({ ...b, v }))])
    .flatMap((b) => [b.v.titel, b.v.text])
    .filter(Boolean)
    .join("\n");
}

export function excerpt(p: Source, max = 180) {
  const s = plainText(p.article?.lead || fullText(p));
  if (s.length <= max) return s;
  return `${s.slice(0, s.lastIndexOf(" ", max)).replace(/[\s,.;:!?]+$/, "")}…`;
}

export const readingMinutes = (p: Source) => Math.max(1, Math.round(plainText(fullText(p)).split(" ").length / 200));

export function newsHref(p: { id: string; title: string }) {
  const slug = plainText(p.title)
    .toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 60)
    .replace(/^-+|-+$/g, "");
  return `/news/${slug ? `${slug}-` : ""}${p.id.slice(0, 8)}`;
}

// Farben: die gewählte Farbe wird so weit aufgehellt oder abgedunkelt, bis man sie lesen kann.
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hexOf = (c: number[]) => `#${c.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("")}`;
const mixHex = (a: string, b: string, t: number) => hexOf(rgb(a).map((n, i) => n + (rgb(b)[i] - n) * t));
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((n) => (n / 255 <= 0.03928 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const NIGHT = "#0d0d0e";
const FIRN = "#f3f1ec";

export const articleColors = (topic: string, a: Article) => pageColors(a.farbe || topicOf(topic).accent, a.design.grund);

/** Farben als CSS-Variablen, auch für die Teamprofile. Alle Texte und Knöpfe darin richten sich danach. */
export function pageColors(base: string, grund: string): Record<string, string> {
  const light = grund === "firn";
  const bg = light ? FIRN : grund === "ton" ? mixHex(NIGHT, base, 0.09) : NIGHT;
  const ink = light ? "#161617" : FIRN;
  let accent = base;
  for (let t = 0.1; contrast(accent, bg) < 4.6 && t <= 1; t += 0.1) accent = mixHex(base, light ? "#000000" : "#ffffff", t);
  return {
    "--color-bg": bg,
    "--color-ink": ink,
    "--color-surface": mixHex(bg, ink, 0.05),
    "--color-raised": mixHex(bg, ink, 0.1),
    "--color-line": mixHex(bg, ink, 0.17),
    "--color-muted": mixHex(bg, ink, 0.66),
    "--color-aqua": accent,
    "--color-accent-ink": contrast(accent, NIGHT) >= contrast(accent, "#ffffff") ? NIGHT : "#ffffff",
    "--color-danger": light ? "#b3261e" : "#ff8a7a",
  };
}
