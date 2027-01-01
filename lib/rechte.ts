// Rechte pro Bereich. Reine Daten, dürfen auch in Client-Komponenten importiert werden.
// Gespeichert beim Discord-Bot (area_rights.py), Schlüssel ist die Discord-ID.

export const AREAS = ["ueberall", "discord", "minecraft", "ttt"] as const;
export type Area = (typeof AREAS)[number];
export const AREA_LABELS: Record<Area, string> = { ueberall: "Überall", discord: "Discord", minecraft: "Minecraft", ttt: "TTT" };

export type Level = "" | "mod" | "admin";
export const LEVEL_LABELS: Record<Level, string> = { "": "Kein Recht", mod: "Mod", admin: "Admin" };
/** Admin gibt es nur auf TTT. Owner ist überall allein der Inhaber und steht nicht zur Auswahl. */
export const LEVELS_OF = (area: Area): Level[] => (area === "ttt" ? ["", "mod", "admin"] : ["", "mod"]);
const WEIGHT: Record<Level, number> = { "": 0, mod: 1, admin: 2 };

export type Rights = Partial<Record<Area, Level>>;

export interface RightsRow {
  /** Discord-ID */
  id: string;
  name: string;
  avatar: string;
  /** Kleine Zeile unter dem Namen, z. B. auf welchen Discord-Servern */
  note: string;
  rights: Rights;
  /** Inhaber: darf immer alles und lässt sich nicht ändern */
  owner?: boolean;
  /** Bereiche, in denen das Spielkonto noch nicht verknüpft ist. Dort kommt ein Recht erst danach an. */
  unlinked?: Area[];
}

/** Antwort von GET /api/site/rights */
export interface RightsResponse {
  /** Der Aracle-Bot hat den heutigen Stand übernommen */
  ready: boolean;
  /** Letzte Verteilung, Unix-Sekunden */
  updated: number | null;
  error: string | null;
  members: { id: string; name: string | null; avatar: string | null; owner: boolean; minecraft: boolean; steam: boolean; rights: Rights }[];
}

export interface RightsChange {
  discord_id: string;
  area: Area;
  level: Level;
}

/** Was wirklich gilt: das höhere von «Überall» und dem Bereich selbst. */
export function effective(rights: Rights, area: Area): Level {
  const own = rights[area] ?? "";
  const all = rights.ueberall ?? "";
  return WEIGHT[all] > WEIGHT[own] ? all : own;
}

export const hasRights = (r: RightsRow) => Boolean(r.owner) || AREAS.some((a) => r.rights[a]);

/** Prüft, was aus dem Browser kommt. Bei der kleinsten Abweichung null. */
export function parseChanges(raw: unknown): RightsChange[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 200) return null;
  const out: RightsChange[] = [];
  for (const c of raw as Record<string, unknown>[]) {
    if (!c || typeof c.discord_id !== "string" || !/^\d{15,20}$/.test(c.discord_id)) return null;
    if (!AREAS.includes(c.area as Area) || !LEVELS_OF(c.area as Area).includes(c.level as Level)) return null;
    out.push({ discord_id: c.discord_id, area: c.area as Area, level: c.level as Level });
  }
  return out;
}
