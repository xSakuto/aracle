import { notFound } from "next/navigation";
import Contours from "@/components/alpine/Contours";
import InquiryBoard from "@/components/dashboard/InquiryBoard";
import NewsForm from "@/components/dashboard/NewsForm";
import NewsList from "@/components/dashboard/NewsList";
import { AttentionSkeleton, AttentionView } from "@/components/dashboard/overview/Attention";
import { GamesKpi, InquiriesKpi, KpiSkeleton, ProjectsKpi, ReachKpi, ServicesKpi } from "@/components/dashboard/overview/Kpis";
import { OverviewGrid, OverviewHead, OverviewHeadSkeleton } from "@/components/dashboard/overview/Layout";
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
import ProfileForm from "@/components/dashboard/ProfileForm";
import ProjectList from "@/components/dashboard/projects/ProjectList";
import AccountBox from "@/components/dashboard/shell/AccountBox";
import Nav, { Badge } from "@/components/dashboard/shell/Nav";
import SearchPalette from "@/components/dashboard/shell/SearchPalette";
import Shell from "@/components/dashboard/shell/Shell";
import RightsTable from "@/components/dashboard/RightsTable";
import TeamTable from "@/components/dashboard/TeamTable";
import { PageHead } from "@/components/dashboard/ui/Page";
import { profileTiles } from "@/components/team/profileTiles";
import { buildAttention } from "@/lib/dashboard/attention";
import { greeting, longDay } from "@/lib/dashboard/format";
import type { RightsRow } from "@/lib/rechte";
import { navGroups, quickActions, searchItems, type Rights, type SearchItem } from "@/lib/dashboard/nav";
import { projectCards } from "@/lib/news-cards";
import { getProjects } from "@/lib/projects";
import { isoToZurichLocal } from "@/lib/zurich-time";
import { sampleMember } from "../../(site)/dev/profil/sample";
import { samplePosts } from "../../(site)/dev/news/sample";
import { topicArts } from "../../dashboard/news/arts";
import { HEAD as RIGHTS_HEAD } from "../../dashboard/mitglieder/head";
import "../../dashboard/dashboard.css";
import { sample } from "./sample";

// Vorschau der Dashboard-Ansichten mit erfundenen Daten, nur lokal.
// Lädt nichts aus der Datenbank und umgeht keine Anmeldung: hier werden nur Ansichten gezeichnet.
export const dynamic = "force-dynamic";
export const metadata = { title: "Vorschau Team-Bereich", robots: { index: false, follow: false } };

const VIEWS = {
  uebersicht: { label: "Übersicht", at: "/dashboard" },
  leer: { label: "Leer", at: "/dashboard" },
  fehler: { label: "Ausfall", at: "/dashboard" },
  laden: { label: "Laden", at: "/dashboard" },
  mitglied: { label: "Ohne Rechte", at: "/dashboard" },
  anfragen: { label: "Anfragen", at: "/dashboard/anfragen" },
  news: { label: "News", at: "/dashboard/news" },
  editor: { label: "News schreiben", at: "/dashboard/news" },
  projekte: { label: "Projekte", at: "/dashboard/projekte" },
  profil: { label: "Mein Profil", at: "/dashboard/profil" },
  rechte: { label: "Rechte", at: "/dashboard/mitglieder" },
  team: { label: "Team", at: "/dashboard/team" },
} as const;
type View = keyof typeof VIEWS;

const ok = <T,>(data: T) => ({ ok: true as const, data });
const down = { ok: false as const, message: "Beispiel: Der Dienst antwortet gerade nicht." };

export default async function DashboardPreview({ searchParams }: { searchParams: Promise<{ ansicht?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { ansicht } = await searchParams;
  const view: View = ansicht && ansicht in VIEWS ? (ansicht as View) : "uebersicht";
  const now = Date.now();
  const d = sample(now);
  const admin = view !== "mitglied";
  const rights: Rights = { is_admin: admin, permissions: [] };
  const extra: SearchItem[] = [
    ...d.projectList.map((p): SearchItem => ({ id: p.slug, group: "Projekte", label: p.title, hint: p.status, href: "/dev/dashboard?ansicht=projekte" })),
    ...d.team.map((m): SearchItem => ({ id: m.id, group: "Team", label: m.name, hint: m.role, href: "/dev/dashboard?ansicht=team" })),
  ];

  return (
    <Shell
      nav={
        <Nav
          groups={navGroups(view === "laden" ? null : rights)}
          loading={view === "laden"}
          current={VIEWS[view].at}
          badges={{ "/dashboard/anfragen": <Badge n={2} label="offen" />, "/dashboard/status": <Badge n={1} label="zu prüfen" /> }}
        />
      }
      account={<AccountBox account={view === "laden" ? null : d.account} />}
      search={<SearchPalette items={[...searchItems(rights), ...extra]} />}
    >
      <nav aria-label="Vorschau wählen" className="dash-tabs mb-12">
        {Object.entries(VIEWS).map(([key, v]) => (
          <a key={key} href={`/dev/dashboard?ansicht=${key}`} aria-current={key === view ? "page" : undefined} className="dash-tab">{v.label}</a>
        ))}
      </nav>
      <PreviewView view={view} now={now} d={d} rights={rights} />
    </Shell>
  );
}

function RightsPreview() {
  // Erfundene Personen, speichern ist hier ausgeschaltet
  const person = (n: number, name: string, note: string, rights: RightsRow["rights"] = {}, owner = false): RightsRow => ({
    id: `1000000000000000${String(n).padStart(2, "0")}`, name, note, rights, owner, avatar: `https://cdn.discordapp.com/embed/avatars/${n % 6}.png`,
  });
  const save = async () => {
    "use server";
    return { ok: false as const, message: "Vorschau: hier wird nichts gespeichert." };
  };
  return (
    <>
      <PageHead {...RIGHTS_HEAD} />
      <RightsTable
        save={save}
        rows={[
          person(1, "Inhaber", "Aracle", {}, true),
          person(2, "Mod für alles", "Aracle", { ueberall: "mod" }),
          person(3, "TTT-Owner", "Aracle", { ttt: "admin" }),
          { ...person(4, "TTT-Mod", "Aracle", { ttt: "mod" }), unlinked: ["ttt"] },
          person(5, "Minecraft-Mod", "Aracle", { minecraft: "mod" }),
          ...Array.from({ length: 60 }, (_, i) => person(i + 6, `Mitglied ${i + 1}`, "Aracle")),
        ]}
      />
    </>
  );
}

async function ProfilePreview() {
  const projects = await getProjects();
  const m = sampleMember(projects);
  // Speichern ist hier ausgeschaltet
  const action = async () => {
    "use server";
    return { error: "Vorschau: hier wird nichts gespeichert." };
  };
  return (
    <>
      <PageHead title="Mein Profil" help="Änderungen sind nach dem Speichern innert einer Minute auf der Teamseite sichtbar." />
      <ProfileForm
        profile={{
          id: "ich", user_id: "ich", email: null, slug: "mia", name: m.name, role: m.role, bio: m.bio, accent: m.accent, photo_url: null, socials: m.socials,
          quote: m.quote, contact_email: m.contactEmail ?? null, discord_username: m.discord ?? null, is_lead: false, is_admin: false, visible: true, listed: true,
          permissions: [], sort: 1, member_since: m.memberSince ?? null, location: m.location ?? "", page: m.page, projects: m.projects,
        }}
        action={action}
        projects={projects.map((p) => ({ slug: p.slug, title: p.title }))}
        tiles={profileTiles(projects)}
        lines={<Contours label={false} />}
        activity={m.activity}
        counts={{ news: m.news, updates: m.updates }}
      />
    </>
  );
}

async function EditorPreview({ now }: { now: number }) {
  const post = samplePosts(now)[0];
  // Speichern ist hier ausgeschaltet
  const action = async () => {
    "use server";
    return { error: "Vorschau: hier wird nichts gespeichert." };
  };
  return (
    <>
      <PageHead title="News bearbeiten" back={{ href: "/dev/dashboard?ansicht=news", label: "News" }} />
      <NewsForm
        action={action}
        emojis={[]}
        defaultSignature="Mia 🔥"
        canEditSignature
        projects={projectCards(await getProjects())}
        author={post.author}
        arts={topicArts()}
        post={{ ...post, id: "", imageUrl: "", published: false, publishLocal: isoToZurichLocal(post.publishedAt), article: post.article! }}
      />
    </>
  );
}

function PreviewView({ view, now, d, rights }: { view: View; now: number; d: ReturnType<typeof sample>; rights: Rights }) {
  switch (view) {
    case "anfragen":
      return (
        <>
          <PageHead title="Anfragen" help="Nachrichten aus dem Kontaktformular. Zuweisen, mit Notizen bearbeiten, archivieren." />
          <InquiryBoard rows={d.board} assignees={d.people} events={d.events} />
        </>
      );
    case "news":
      return (
        <>
          <PageHead title="News" help="Beiträge erscheinen auf /news, der Discord-Bot postet sie automatisch." />
          <NewsList rows={d.newsList} />
        </>
      );
    case "editor":
      return <EditorPreview now={now} />;
    case "profil":
      return <ProfilePreview />;
    case "projekte":
      return (
        <>
          <PageHead title="Projekte" help="Texte, Bilder und Status der Projekte pflegen und den Changelog führen." />
          <ProjectList rows={d.projectList} />
        </>
      );
    case "rechte":
      return <RightsPreview />;
    case "team":
      return (
        <>
          <PageHead title="Team" help="3 Profile, 2 davon auf der Website sichtbar." />
          <TeamTable rows={d.team} />
        </>
      );
    case "laden":
      return (
        <>
          <OverviewHeadSkeleton />
          <OverviewGrid
            kpis={[0, 1, 2, 3].map((i) => <KpiSkeleton key={i} />)}
            main={<><AttentionSkeleton /><PanelSkeleton title="Offene Anfragen" /><PanelSkeleton title="News" rows={5} /><ChannelsSkeleton /></>}
            side={<><SlimSkeleton title="Dienste" /><SlimSkeleton title="Game-Server" /></>}
          />
        </>
      );
  }

  const empty = view === "leer";
  const broken = view === "fehler";
  const admin = rights.is_admin;
  const inquiries = broken ? down : ok(empty ? [] : d.inquiries);
  const services = broken ? down : ok(d.services);
  const games = broken ? down : ok(d.games);
  const channels = broken ? down : ok(d.channels);
  const attention = buildAttention({
    now,
    myId: "ich",
    inquiries: !admin ? null : broken ? down : ok(empty ? [] : d.inquiries),
    incidents: !admin ? null : broken ? down : ok(empty ? [] : d.incidents),
    drafts: !admin ? null : ok(empty ? [] : d.drafts),
    neverLoggedIn: !admin ? null : ok(empty ? [] : [{ name: "Nora Neu" }]),
    profileGaps: empty ? [] : ["Foto", "Discord-Login"],
  });

  return (
    <>
      <OverviewHead greeting={`${greeting(now)}, Mia`} day={longDay(now)} actions={quickActions(rights)} />
      <OverviewGrid
        kpis={
          <>
            {admin ? <InquiriesKpi data={inquiries} /> : <ProjectsKpi rows={d.projects} />}
            <ServicesKpi data={services} href="/dashboard/status" />
            <GamesKpi data={games} />
            <ReachKpi data={channels} />
          </>
        }
        main={
          <>
            <AttentionView data={attention} />
            {admin && <InquiriesPanel data={inquiries} now={now} />}
            <NewsPanel rows={empty ? [] : admin ? d.news : d.news.slice(2)} canEdit={admin} />
            <ChannelsPanel data={channels} />
          </>
        }
        side={
          <>
            <ServicesPanel data={services} link={{ href: "/dashboard/status", label: "Status und Alarm" }} />
            <GamesPanel data={games} />
            <ProjectsPanel rows={empty ? [] : d.projects} />
            <UpdatesPanel rows={empty ? [] : d.updates} />
            {admin && <BotPanel data={broken ? down : ok(d.bot)} />}
          </>
        }
      />
    </>
  );
}
