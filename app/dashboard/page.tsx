import { Suspense } from "react";
import NoProfile from "@/components/dashboard/NoProfile";
import { AttentionSkeleton, AttentionView } from "@/components/dashboard/overview/Attention";
import { GamesKpi, InquiriesKpi, KpiSkeleton, ProjectsKpi, ReachKpi, ServicesKpi } from "@/components/dashboard/overview/Kpis";
import { OverviewGrid, OverviewHead } from "@/components/dashboard/overview/Layout";
import {
  BotPanel,
  ChannelsPanel,
  ChannelsSkeleton,
  GamesPanel,
  InquiriesPanel,
  NewsPanel,
  PanelSkeleton,
  ProjectsPanel,
  ServicesPanel,
  SlimSkeleton,
  UpdatesPanel,
} from "@/components/dashboard/overview/Panels";
import { SERVICES } from "@/data/status";
import { buildAttention } from "@/lib/dashboard/attention";
import {
  loadBot,
  loadChannels,
  loadGameServers,
  loadLatestNews,
  loadMyProjects,
  loadNeverLoggedIn,
  loadOpenInquiries,
  loadPendingIncidents,
  loadRecentUpdates,
  loadServices,
  loadUnpublishedNews,
  profileGaps,
} from "@/lib/dashboard/data";
import { greeting, longDay } from "@/lib/dashboard/format";
import { quickActions } from "@/lib/dashboard/nav";
import { canAccess } from "@/lib/permissions";
import { requireMember, type FullProfile } from "@/lib/session";

export const metadata = { title: "Übersicht" };

// Jeder Bereich lädt für sich. Ein langsamer Dienst hält nur seinen eigenen Platzhalter auf.

async function Attention({ me, discordLinked }: { me: FullProfile; discordLinked: boolean }) {
  const [inquiries, incidents, news, neverLoggedIn] = await Promise.all([
    loadOpenInquiries(),
    loadPendingIncidents(),
    loadUnpublishedNews(),
    loadNeverLoggedIn(),
  ]);
  const drafts = news?.ok ? { ok: true as const, data: news.data.drafts } : news;
  return (
    <AttentionView
      data={buildAttention({ now: Date.now(), myId: me.id, inquiries, incidents, drafts, neverLoggedIn, profileGaps: profileGaps(me, discordLinked) })}
    />
  );
}

async function Inquiries() {
  const data = await loadOpenInquiries();
  return data && <InquiriesPanel data={data} now={Date.now()} />;
}

async function News({ canEdit }: { canEdit: boolean }) {
  const [own, latest] = await Promise.all([loadUnpublishedNews(), loadLatestNews()]);
  const open = own?.ok ? [...own.data.planned, ...own.data.drafts].slice(0, 3) : [];
  return <NewsPanel rows={[...open, ...latest]} error={own && !own.ok ? own.message : undefined} canEdit={canEdit} />;
}

// Kennzahlen. Die Abfragen laufen nur einmal pro Seite, auch wenn unten dieselben Daten stehen.
async function InquiriesNow() {
  const data = await loadOpenInquiries();
  return data && <InquiriesKpi data={data} />;
}
const ProjectsNow = async () => <ProjectsKpi rows={await loadMyProjects()} />;
const ServicesNow = async ({ admin }: { admin: boolean }) => <ServicesKpi data={await loadServices()} href={admin ? "/dashboard/status" : "/status"} />;
const GamesNow = async () => <GamesKpi data={await loadGameServers()} />;
const ReachNow = async () => <ReachKpi data={await loadChannels()} />;

const Projects = async () => <ProjectsPanel rows={await loadMyProjects()} />;
const Updates = async () => <UpdatesPanel rows={await loadRecentUpdates()} />;
const Channels = async () => <ChannelsPanel data={await loadChannels()} />;
const Games = async () => <GamesPanel data={await loadGameServers()} />;
const Services = async ({ admin }: { admin: boolean }) => (
  <ServicesPanel data={await loadServices()} link={admin ? { href: "/dashboard/status", label: "Status und Alarm" } : { href: "/status", label: "Zur Statusseite" }} />
);

async function Bot() {
  const data = await loadBot();
  return data && <BotPanel data={data} />;
}

const GAMES = SERVICES.filter((s) => s.public && !s.planned && s.check.type === "game").length;
const OTHERS = SERVICES.filter((s) => s.public && !s.planned && s.check.type !== "game").length;

export default async function DashboardPage() {
  const { user, me } = await requireMember();
  if (!me) return <NoProfile email={user.email} />;

  const now = Date.now();
  const discordLinked = Boolean(user.identities?.some((i) => i.provider === "discord"));

  return (
    <>
      <OverviewHead greeting={`${greeting(now)}, ${me.name.split(" ")[0]}`} day={longDay(now)} actions={quickActions(me)} />
      <OverviewGrid
        kpis={
          <>
            <Suspense fallback={<KpiSkeleton />}>{canAccess(me, "anfragen") ? <InquiriesNow /> : <ProjectsNow />}</Suspense>
            <Suspense fallback={<KpiSkeleton />}><ServicesNow admin={me.is_admin} /></Suspense>
            <Suspense fallback={<KpiSkeleton />}><GamesNow /></Suspense>
            <Suspense fallback={<KpiSkeleton />}><ReachNow /></Suspense>
          </>
        }
        main={
          <>
            <Suspense fallback={<AttentionSkeleton />}><Attention me={me} discordLinked={discordLinked} /></Suspense>
            {canAccess(me, "anfragen") && <Suspense fallback={<PanelSkeleton title="Offene Anfragen" />}><Inquiries /></Suspense>}
            <Suspense fallback={<PanelSkeleton title="News" rows={5} />}><News canEdit={canAccess(me, "news")} /></Suspense>
            <Suspense fallback={<ChannelsSkeleton />}><Channels /></Suspense>
          </>
        }
        side={
          <>
            <Suspense fallback={<SlimSkeleton title="Dienste" rows={OTHERS} />}><Services admin={me.is_admin} /></Suspense>
            <Suspense fallback={<SlimSkeleton title="Game-Server" rows={GAMES} />}><Games /></Suspense>
            <Suspense fallback={<PanelSkeleton title="Deine Projekte" rows={Math.max(1, me.projects.length)} />}><Projects /></Suspense>
            <Suspense fallback={<PanelSkeleton title="Letzte Änderungen" />}><Updates /></Suspense>
            {canAccess(me, "bot") && <Suspense fallback={<SlimSkeleton title="Discord-Bot" />}><Bot /></Suspense>}
          </>
        }
      />
    </>
  );
}
