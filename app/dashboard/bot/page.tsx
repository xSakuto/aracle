import GlobalView from "@/components/dashboard/bot/GlobalView";
import OverviewView from "@/components/dashboard/bot/OverviewView";
import { BOT_HEADS, BotDown, BotOverviewSkeleton, BotShell } from "@/components/dashboard/bot/Shell";
import { Problem } from "@/components/dashboard/ui/Page";
import { GLOBAL_SCOPE, type GlobalBoard, type Overview } from "@/lib/bot-api";
import { requirePermission } from "@/lib/session";
import { botData, botGlobal } from "./context";
import NavSlot from "./NavSlot";

export const metadata = { title: "Discord-Bot" };

type Search = Promise<{ g?: string; ok?: string; fehler?: string }>;

async function Global() {
  const res = await botGlobal<GlobalBoard>("/api/site/global");
  if (res.ok) return <GlobalView data={res.data} />;
  if (res.status === 404) {
    return (
      <Problem title="Globale Rangliste noch nicht verfügbar">
        Der Bot kennt diese Abfrage noch nicht. Sie muss auf dem Bot-Server eingespielt werden.
      </Problem>
    );
  }
  return <BotDown message={res.message} />;
}

async function Guild({ g }: { g?: string }) {
  const res = await botData<Overview>(g, (id) => `/api/site/overview?g=${id}`);
  return res.ok ? <OverviewView data={res.data} /> : <BotDown message={res.message} />;
}

export default async function BotOverviewPage({ searchParams }: { searchParams: Search }) {
  const [{ g, ok, fehler }] = await Promise.all([searchParams, requirePermission("bot")]);
  return (
    <BotShell head={BOT_HEADS.overview} nav={<NavSlot g={g} />} flash={{ ok, fehler }} reloadKey={g ?? ""} skeleton={<BotOverviewSkeleton />}>
      {g === GLOBAL_SCOPE ? <Global /> : <Guild g={g} />}
    </BotShell>
  );
}
