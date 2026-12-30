// Was die Ansichten im Dashboard anzeigen. Reine Typen: Darstellung und Datenzugriff bleiben getrennt.

export interface Account {
  name: string;
  /** Rolle, Discord-Name oder E-Mail */
  detail: string;
  photo: string | null;
  accent: string;
}

/** Ergebnis einer Abfrage: entweder Daten oder ein Satz, der erklärt, was fehlt. */
export type Loaded<T> = { ok: true; data: T } | { ok: false; message: string };

export interface AttentionItem {
  id: string;
  /** Kurz und als Handlung formuliert */
  title: string;
  detail?: string;
  href: string;
  /** jetzt: jemand wartet oder etwas ist kaputt. bald: angefangen, liegt bei dir. profil: ohne Eile */
  level: "jetzt" | "bald" | "profil";
}

export interface AttentionData {
  items: AttentionItem[];
  /** Bereiche, die gerade nicht geladen werden konnten. Sonst sähe "nichts offen" wie Entwarnung aus. */
  failed: string[];
}

export interface InquirySummary {
  id: string;
  name: string;
  company: string | null;
  type: string;
  status: "neu" | "in_bearbeitung" | "archiviert";
  createdAt: string;
  assignedTo: string | null;
}

export type NewsState = "entwurf" | "geplant" | "live";

export interface NewsSummary {
  id: string;
  title: string;
  topic: string;
  state: NewsState;
  at: string;
  href: string;
}

export interface ServiceNow {
  id: string;
  name: string;
  group: string;
  state: "up" | "down" | "unknown";
  detail: string;
  latency: number | null;
}

export interface GameNow {
  id: string;
  name: string;
  state: "online" | "starting" | "offline" | "unknown";
  players: { online: number; max: number } | null;
  detail: string;
}

export interface ChannelRow {
  brand: string;
  views: number;
  followers: number;
  at: string;
  channels: { platform: string; url: string; followers: number; views?: number; stale: boolean; at: string }[];
}

export interface ProjectSummary {
  slug: string;
  title: string;
  status: string;
  role: string;
  mark: string | null;
  hidden: boolean;
}

export interface UpdateSummary {
  id: string;
  project: string;
  title: string;
  version: string;
  at: string;
  author: string | null;
  href: string;
}

export interface BotSummary {
  guild: string | null;
  version: string | null;
  members: number;
  inVoice: number;
  counting: { streak: number; record: number };
  wordchain: { streak: number; record: number };
}
