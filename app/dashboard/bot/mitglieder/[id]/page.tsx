import MemberView from "@/components/dashboard/bot/MemberView";
import { BOT_HEADS, BotDown, BotListSkeleton, BotShell } from "@/components/dashboard/bot/Shell";
import { Problem } from "@/components/dashboard/ui/Page";
import type { MemberDetail } from "@/lib/bot-api";
import { requirePermission } from "@/lib/session";
import { botData } from "../../context";
import NavSlot from "../../NavSlot";

export const metadata = { title: "Mitglied verwalten" };

async function Member({ g, id }: { g?: string; id: string }) {
  if (!/^\d{1,20}$/.test(id)) return <Problem title="Ungültige Mitglieds-ID" />;
  const res = await botData<MemberDetail>(g, (guild) => `/api/site/member?g=${guild}&u=${id}`);
  if (!res.ok) return <BotDown message={res.message} />;
  return <MemberView d={res.data} guildId={res.guild.id} />;
}

export default async function BotMemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ g?: string; ok?: string; fehler?: string }>;
}) {
  const [{ id }, { g, ok, fehler }] = await Promise.all([params, searchParams, requirePermission("bot")]);
  const back = { href: `/dashboard/bot/mitglieder${g ? `?g=${encodeURIComponent(g)}` : ""}`, label: "Mitglieder" };
  return (
    <BotShell
      head={{ ...BOT_HEADS.member, back }}
      nav={<NavSlot g={g} />}
      flash={{ ok, fehler }}
      reloadKey={`${g ?? ""}-${id}`}
      skeleton={<BotListSkeleton rows={5} />}
    >
      <Member g={g} id={id} />
    </BotShell>
  );
}
