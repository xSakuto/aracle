import ModerationView from "@/components/dashboard/bot/ModerationView";
import { BOT_HEADS, BotDown, BotListSkeleton, BotShell } from "@/components/dashboard/bot/Shell";
import type { Moderation } from "@/lib/bot-api";
import { requirePermission } from "@/lib/session";
import { botData } from "../context";
import NavSlot from "../NavSlot";

export const metadata = { title: "Moderation" };

type Search = Promise<{ g?: string; ok?: string; fehler?: string }>;

async function Log({ g }: { g?: string }) {
  const res = await botData<Moderation>(g, (id) => `/api/site/moderation?g=${id}`);
  return res.ok ? <ModerationView data={res.data} guildId={res.guild.id} /> : <BotDown message={res.message} />;
}

export default async function BotModerationPage({ searchParams }: { searchParams: Search }) {
  const [{ g, ok, fehler }] = await Promise.all([searchParams, requirePermission("bot")]);
  return (
    <BotShell head={BOT_HEADS.moderation} nav={<NavSlot g={g} />} flash={{ ok, fehler }} reloadKey={g ?? ""} skeleton={<BotListSkeleton avatar={false} />}>
      <Log g={g} />
    </BotShell>
  );
}
