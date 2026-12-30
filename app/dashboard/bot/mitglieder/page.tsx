import MemberTable from "@/components/dashboard/bot/MemberTable";
import { BOT_HEADS, BotDown, BotListSkeleton, BotShell } from "@/components/dashboard/bot/Shell";
import type { MemberList } from "@/lib/bot-api";
import { requirePermission } from "@/lib/session";
import { botData } from "../context";
import NavSlot from "../NavSlot";

export const metadata = { title: "Discord-Mitglieder" };

type Search = Promise<{ g?: string; ok?: string; fehler?: string }>;

async function Members({ g }: { g?: string }) {
  const res = await botData<MemberList>(g, (id) => `/api/site/members?g=${id}`);
  if (!res.ok) return <BotDown message={res.message} />;
  return <MemberTable members={res.data.members} rankType={res.data.rank_type} guildId={res.guild.id} />;
}

export default async function BotMembersPage({ searchParams }: { searchParams: Search }) {
  const [{ g, ok, fehler }] = await Promise.all([searchParams, requirePermission("bot")]);
  return (
    <BotShell head={BOT_HEADS.members} nav={<NavSlot g={g} />} flash={{ ok, fehler }} reloadKey={g ?? ""} skeleton={<BotListSkeleton />}>
      <Members g={g} />
    </BotShell>
  );
}
