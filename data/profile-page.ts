import { asImage, asLink, obj, percent, pick, type Option } from "@/data/news-article";
import { SOCIAL_LABELS, type Social } from "@/data/socials";

// Die eigene Gestaltung eines Teamprofils. Steht als ein Feld (page) in der Tabelle profiles,
// siehe supabase/2026-12-profil-seite.sql. Ohne das Feld gilt EMPTY_PAGE.

export const PAGE_DESIGN = {
  kopf: { label: "Motiv", options: [["linien", "Höhenlinien"], ["bild", "Eigenes Banner"], ["ruhig", "Ohne"]] },
  grund: { label: "Hintergrund", options: [["nacht", "Schwarz"], ["ton", "Leicht getönt"], ["firn", "Hell (Firn)"]] },
  foto: { label: "Form vom Foto", options: [["hoch", "Hochformat"], ["quadrat", "Quadrat"], ["rund", "Rund"]] },
  look: { label: "Look vom Foto", options: [["duo", "Schwarzweiss, farbig beim Zeigen"], ["farbe", "Farbig"], ["sw", "Schwarzweiss"]] },
  schrift: { label: "Schrift vom Namen", options: [["satoshi", "Satoshi"], ["helvetica", "Helvetica"]] },
  start: { label: "Zuerst offen", options: [["uebersicht", "Übersicht"], ["projekte", "Projekte"], ["aktivitaet", "Aktivität"]] },
} as const satisfies Record<string, { label: string; options: readonly Option[] }>;
export type PageDesignKey = keyof typeof PAGE_DESIGN;

export const PAGE_SWITCHES = {
  zahlen: "Zahlen zeigen (Beiträge, Projekte)",
  abzeichen: "Abzeichen zeigen",
  rollen: "Rollen in Projekten zeigen",
  zuletzt: "Letzte Beiträge zeigen",
  discord: "Meinen Discord-Namen zeigen",
} as const;
export type PageSwitch = keyof typeof PAGE_SWITCHES;

/** Konten ohne eigenes Symbol: Plattform, Name und wer will ein Link */
export const ACCOUNT_TYPES = [
  "Steam", "Minecraft", "PlayStation", "Xbox", "Nintendo", "Epic Games", "Riot Games", "Battle.net",
  "Spotify", "SoundCloud", "Bluesky", "Mastodon", "Reddit", "Threads", "Andere",
] as const;

export interface Account { type: string; name: string; url: string }
export interface Fact { k: string; v: string }

export interface ProfilePage {
  /** Benutzertitel unter dem Namen */
  title: string;
  /** Was gerade läuft */
  status: string;
  /** Langer Text, dieselbe Formatierung wie in den News */
  about: string;
  signature: string;
  cover: string;
  x: number;
  y: number;
  design: Record<PageDesignKey, string>;
  an: Record<PageSwitch, boolean>;
  facts: Fact[];
  tags: string[];
  accounts: Account[];
  /** Angeheftete Projekte, Reihenfolge zählt */
  pins: string[];
}

export const EMPTY_PAGE: ProfilePage = {
  title: "", status: "", about: "", signature: "", cover: "", x: 50, y: 50,
  design: { kopf: "linien", grund: "nacht", foto: "hoch", look: "duo", schrift: "satoshi", start: "uebersicht" },
  an: { zahlen: true, abzeichen: true, rollen: true, zuletzt: true, discord: false },
  facts: [], tags: [], accounts: [], pins: [],
};

export const LIMITS = { facts: 10, tags: 20, accounts: 12, pins: 4, about: 5000 };

const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
/** Wer «steamcommunity.com/…» eintippt, meint https */
const withScheme = (v: unknown) => {
  const s = String(v ?? "").trim();
  return s ? asLink(/^[a-z]+:|^\//i.test(s) ? s : `https://${s}`) : "";
};
const list = (v: unknown) => (Array.isArray(v) ? v : []);

/** Aus Formular und Datenbank kommt nur durch, was oben beschrieben ist */
export function cleanPage(raw: unknown): ProfilePage {
  const r = obj(raw);
  const design = obj(r.design);
  const an = obj(r.an);
  return {
    title: line(r.title, 60),
    status: line(r.status, 120),
    about: text(r.about, LIMITS.about),
    signature: text(r.signature, 300),
    cover: asImage(r.cover),
    x: percent(r.x),
    y: percent(r.y),
    design: Object.fromEntries((Object.keys(PAGE_DESIGN) as PageDesignKey[]).map((k) => [k, pick(PAGE_DESIGN[k].options, design[k])])) as ProfilePage["design"],
    an: Object.fromEntries((Object.keys(PAGE_SWITCHES) as PageSwitch[]).map((k) => [k, typeof an[k] === "boolean" ? an[k] : EMPTY_PAGE.an[k]])) as ProfilePage["an"],
    facts: list(r.facts).map(obj).map((f) => ({ k: line(f.k, 40), v: line(f.v, 120) })).filter((f) => f.k && f.v).slice(0, LIMITS.facts),
    tags: [...new Set(list(r.tags).map((t) => line(t, 40)).filter(Boolean))].slice(0, LIMITS.tags),
    accounts: list(r.accounts).map(obj)
      .map((a) => ({ type: pick(ACCOUNT_TYPES.map((t) => [t, t] as const), a.type), name: line(a.name, 60), url: withScheme(a.url) }))
      .filter((a) => a.name)
      .slice(0, LIMITS.accounts),
    pins: [...new Set(list(r.pins).map((p) => String(p).replace(/[^\w-]/g, "").slice(0, 80)).filter(Boolean))].slice(0, LIMITS.pins),
  };
}

export const isEmptyPage = (p: ProfilePage) => JSON.stringify(p) === JSON.stringify(EMPTY_PAGE);

/** Lesbarer Name zu einem Social-Link: @name, Domain oder eine kurze Beschreibung */
export function socialHandle({ type, url }: Social): string {
  try {
    const u = new URL(url);
    if (type === "website") return u.host.replace(/^www\./, "");
    if (type === "discord") return "Server-Einladung";
    const parts = decodeURIComponent(u.pathname).split("/").filter(Boolean);
    const last = parts.at(-1) ?? "";
    if (!last || parts[0] === "channel") return "Kanal ansehen";
    return type === "linkedin" ? last : `@${last.replace(/^@/, "")}`;
  } catch {
    return SOCIAL_LABELS[type];
  }
}

export interface Badge { label: string; hint: string; strong?: boolean }

/** Abzeichen vergibt niemand von Hand, sie ergeben sich aus dem, was wirklich da ist. */
export function badgesFor(m: { lead: boolean; since: Date | null; projects: number; news: number; updates: number; discord: boolean }, now = new Date()): Badge[] {
  const years = m.since ? yearsSince(m.since, now) : 0;
  return [
    ...(m.lead ? [{ label: "Leitung", hint: "Leitet Aracle", strong: true }] : []),
    ...(years >= 1 ? [{ label: years === 1 ? "1 Jahr dabei" : `${years} Jahre dabei`, hint: "Seit dem Beitritt" }] : []),
    ...(m.projects >= 5 ? [{ label: "Vielseitig", hint: "An fünf oder mehr Projekten beteiligt" }] : []),
    ...(m.news > 0 ? [{ label: "News", hint: "Hat schon News geschrieben" }] : []),
    ...(m.updates > 0 ? [{ label: "Changelog", hint: "Hat schon Änderungen an Projekten veröffentlicht" }] : []),
    ...(m.discord ? [{ label: "Discord verknüpft", hint: "Konto mit Discord bestätigt" }] : []),
  ];
}

export function yearsSince(since: Date, now = new Date()) {
  const y = now.getFullYear() - since.getFullYear();
  const early = now.getMonth() < since.getMonth() || (now.getMonth() === since.getMonth() && now.getDate() < since.getDate());
  return Math.max(0, y - (early ? 1 : 0));
}

/** Vorauswahl für neue und alte Profile. Das frühere Standard-Aqua ist heute Firn. */
export const DEFAULT_ACCENT = "#f3f1ec";
export const asAccent = (hex: string | null | undefined) => (!hex || hex.toLowerCase() === "#00ffff" ? DEFAULT_ACCENT : hex);

