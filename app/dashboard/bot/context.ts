import { cache } from "react";
import { BotApiError, botFetch, pickGuild, type BotGuild, type Health } from "@/lib/bot-api";
import { requirePermission } from "@/lib/session";

export type BotResult<T> = { ok: true; data: T; guild: BotGuild } | { ok: false; message: string; status?: number };

const fail = (err: unknown) => ({
  ok: false as const,
  message: err instanceof Error ? err.message : "Unbekannter Fehler",
  status: err instanceof BotApiError ? err.status : undefined,
});

const signer = async () => {
  const { user } = await requirePermission("bot");
  return user.email ?? user.id;
};

/** Server und Version des Bots. Einmal pro Anfrage, Navigation und Inhalt teilen sich die Antwort. */
export const botHealth = cache(async (): Promise<{ health: Health | null; message: string; status?: number }> => {
  const user = await signer();
  try {
    return { health: await botFetch<Health>("/api/site/health", { user }), message: "" };
  } catch (err) {
    return { health: null, ...fail(err) };
  }
});

/**
 * Daten eines Servers. Steht er schon in der Adresse, laufen Serverliste und Daten gleichzeitig,
 * sonst muss zuerst die Liste da sein.
 */
export async function botData<T>(wanted: string | undefined, path: (guildId: string) => string): Promise<BotResult<T>> {
  const user = await signer();
  const load = (id: string) =>
    botFetch<T>(path(id), { user }).then((data) => ({ ok: true as const, data }), fail);

  const early = wanted && /^\d{1,20}$/.test(wanted) ? load(wanted) : null;
  const { health, message, status } = await botHealth();
  if (!health) return { ok: false, message, status };
  const guild = pickGuild(health.guilds, wanted);
  if (!guild) return { ok: false, message: "Der Bot ist auf keinem Server." };
  const res = await (early && guild.id === wanted ? early : load(guild.id));
  return res.ok ? { ...res, guild } : res;
}

/** Daten ohne Bezug zu einem Server */
export async function botGlobal<T>(path: string): Promise<{ ok: true; data: T } | { ok: false; message: string; status?: number }> {
  const user = await signer();
  return botFetch<T>(path, { user }).then((data) => ({ ok: true as const, data }), fail);
}
