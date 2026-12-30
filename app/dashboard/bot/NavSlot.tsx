import BotNav from "@/components/dashboard/bot/BotNav";
import { GLOBAL_SCOPE, pickGuild } from "@/lib/bot-api";
import { botHealth } from "./context";

/** Reiter, sobald die Serverliste da ist. Ohne Verbindung meldet der Inhalt den Fehler. */
export default async function NavSlot({ g }: { g?: string }) {
  const { health } = await botHealth();
  const guild = health && pickGuild(health.guilds, g);
  if (!health || !guild) return null;
  return <BotNav guilds={health.guilds} current={g === GLOBAL_SCOPE ? GLOBAL_SCOPE : guild.id} version={health.version} />;
}
