import { GAMESTATUS_URL } from "@/data/status";

// Öffentlicher Zustand der Game-Server (games.aracle.ch). Läuft auf Server und im Browser.

export interface GameServer {
  id: string;
  state: string;
  players: { online: number; max: number } | null;
  /** z. B. "Paper 26.3" */
  detail: string;
}
export type GameServers = Record<string, GameServer>;

export async function fetchGameServers(init?: RequestInit): Promise<GameServers | null> {
  try {
    const res = await fetch(GAMESTATUS_URL, { signal: AbortSignal.timeout(4000), ...init });
    if (!res.ok) return null;
    const data = (await res.json()) as { servers?: GameServer[] };
    if (!Array.isArray(data.servers)) return null;
    return Object.fromEntries(data.servers.map((s) => [s.id, { id: s.id, state: s.state, players: s.players, detail: s.detail }]));
  } catch {
    return null;
  }
}

/** Minecraft-Version aus der Serverantwort, damit sie auf der Seite nie veraltet */
export const minecraftVersion = (s: GameServers | null) => s?.smp?.detail.match(/\d+(?:\.\d+)+/)?.[0];
