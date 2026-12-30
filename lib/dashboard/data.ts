import { cache } from "react";
import { unstable_cache } from "next/cache";
import { typeLabel } from "@/data/inquiry";
import { SERVICES } from "@/data/status";
import { botFetch, pickGuild, type Health, type Overview } from "@/lib/bot-api";
import { getChannelStats } from "@/lib/channels";
import type { OpenIncident } from "@/lib/dashboard/attention";
import { withTimeout } from "@/lib/dashboard/timeout";
import type {
  Account,
  BotSummary,
  ChannelRow,
  GameNow,
  InquirySummary,
  Loaded,
  NewsSummary,
  ProjectSummary,
  ServiceNow,
  UpdateSummary,
} from "@/lib/dashboard/types";
import { fetchGameServers } from "@/lib/gameservers";
import { newsHref } from "@/data/news-article";
import { getPublishedNews } from "@/lib/news";
import { canAccess } from "@/lib/permissions";
import { getProjectRows, getRecentUpdates, mergeProjects } from "@/lib/projects";
import { requireMember, type FullProfile } from "@/lib/session";
import { supabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/server";

// Datenzugriff fürs Dashboard. Personenbezogenes liegt höchstens in React.cache, also nur
// innerhalb einer einzigen Anfrage. Über Anfragen hinweg (unstable_cache, fetch-Cache) wird
// nur geteilt, was ohnehin öffentlich auf der Website steht.

const OFFLINE = "Gerade nicht ladbar. Lade die Seite in einem Moment neu.";

// ─────────────────────────────────────────────
// Rahmen
// ─────────────────────────────────────────────

export function toAccount(me: FullProfile | null, email: string | undefined): Account {
  return {
    name: me?.name ?? "Ohne Profil",
    detail: me?.role || (me?.discord_username ? `Discord: ${me.discord_username}` : (email ?? "")),
    photo: me?.photo_url ?? null,
    accent: me?.accent ?? "#f3f1ec",
  };
}

/** Offene Anfragen für den Zähler in der Navigation. */
export const countOpenInquiries = cache(async (): Promise<number> => {
  const { supabase, me } = await requireMember();
  if (!canAccess(me, "anfragen")) return 0;
  const { count } = await supabase.from("inquiries").select("id", { count: "exact", head: true }).neq("status", "archiviert");
  return count ?? 0;
});

/** Störungen, bei denen noch niemand entschieden hat, ob es ein echter Ausfall war. */
export const countPendingIncidents = cache(async (): Promise<number> => {
  const { supabase, me } = await requireMember();
  if (!me?.is_admin) return 0;
  const { count } = await supabase.from("status_incidents").select("id", { count: "exact", head: true }).eq("review", "pending");
  return count ?? 0;
});

// ─────────────────────────────────────────────
// Übersicht: eigene Datenbank
// ─────────────────────────────────────────────

/** Alle Anfragen, die noch nicht im Archiv liegen. null: nicht freigeschaltet. */
export const loadOpenInquiries = cache(async (): Promise<Loaded<InquirySummary[]> | null> => {
  const { supabase, me } = await requireMember();
  if (!canAccess(me, "anfragen")) return null;
  const { data, error } = await supabase
    .from("inquiries")
    .select("id, created_at, name, company, project_type, status, assigned_to")
    .neq("status", "archiviert")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) return { ok: false, message: OFFLINE };
  type Row = { id: string; created_at: string; name: string; company: string | null; project_type: string; status: InquirySummary["status"]; assigned_to: string | null };
  return {
    ok: true,
    data: (data as Row[]).map((r) => ({
      id: r.id,
      name: r.name,
      company: r.company,
      type: typeLabel(r.project_type),
      status: r.status,
      createdAt: r.created_at,
      assignedTo: r.assigned_to,
    })),
  };
});

export const loadPendingIncidents = cache(async (): Promise<Loaded<OpenIncident[]> | null> => {
  const { supabase, me } = await requireMember();
  if (!me?.is_admin) return null;
  const { data, error } = await supabase
    .from("status_incidents")
    .select("id, service, started_at, resolved_at")
    .eq("review", "pending")
    .order("started_at", { ascending: false })
    .limit(50);
  if (error) return { ok: false, message: OFFLINE };
  type Row = { id: number; service: string; started_at: string; resolved_at: string | null };
  return {
    ok: true,
    data: (data as Row[]).map((r) => ({
      id: r.id,
      name: SERVICES.find((s) => s.id === r.service)?.name ?? r.service,
      startedAt: r.started_at,
      resolvedAt: r.resolved_at,
    })),
  };
});

type NewsRow = { id: string; title: string; topic: string; publish_at: string };

/** Entwürfe und Geplantes. Nur mit der Berechtigung "news". */
export const loadUnpublishedNews = cache(async (): Promise<Loaded<{ drafts: NewsSummary[]; planned: NewsSummary[] }> | null> => {
  const { supabase, me } = await requireMember();
  if (!canAccess(me, "news")) return null;
  const now = new Date().toISOString();
  const [drafts, planned] = await Promise.all([
    supabase.from("news_posts").select("id, title, topic, publish_at").eq("published", false).order("created_at", { ascending: false }).limit(20),
    supabase.from("news_posts").select("id, title, topic, publish_at").eq("published", true).gt("publish_at", now).order("publish_at").limit(20),
  ]);
  if (drafts.error || planned.error) return { ok: false, message: OFFLINE };
  const map = (rows: NewsRow[], state: NewsSummary["state"]) =>
    rows.map((r): NewsSummary => ({ id: r.id, title: r.title, topic: r.topic, state, at: r.publish_at, href: `/dashboard/news/${r.id}` }));
  return { ok: true, data: { drafts: map(drafts.data as NewsRow[], "entwurf"), planned: map(planned.data as NewsRow[], "geplant") } };
});

/** Zuletzt veröffentlichte News. Öffentlich, deshalb für alle im Team. */
export const loadLatestNews = cache(async (): Promise<NewsSummary[]> => {
  const [{ me }, posts] = await Promise.all([requireMember(), getPublishedNews(5)]);
  const edit = canAccess(me, "news");
  return posts.map((p) => ({ id: p.id, title: p.title, topic: p.topic, state: "live", at: p.publishedAt, href: edit ? `/dashboard/news/${p.id}` : newsHref(p) }));
});

export const loadNeverLoggedIn = cache(async (): Promise<Loaded<{ name: string }[]> | null> => {
  const { supabase, me } = await requireMember();
  if (!me?.is_admin) return null;
  const { data, error } = await supabase.from("profiles").select("name").is("user_id", null).order("sort");
  if (error) return { ok: false, message: OFFLINE };
  return { ok: true, data: data as { name: string }[] };
});

/** Was am eigenen Profil noch fehlt. */
export function profileGaps(me: FullProfile, discordLinked: boolean): string[] {
  return [
    ...(me.photo_url ? [] : ["Foto"]),
    ...(me.bio ? [] : ["Kurzbeschreibung"]),
    ...(me.quote ? [] : ["Zitat"]),
    ...(me.socials.length ? [] : ["Social-Links"]),
    ...(discordLinked ? [] : ["Discord-Login"]),
  ];
}

const rowsOnce = cache(getProjectRows);

/** Alle Projekte samt versteckten und im Dashboard angelegten. */
export const loadAllProjects = cache(async () => {
  const rows = await rowsOnce();
  return {
    projects: mergeProjects(rows.map((r) => ({ ...r, hidden: false }))),
    hidden: new Set(rows.filter((r) => r.hidden).map((r) => r.slug)),
    editedAt: new Map(rows.map((r) => [r.slug, r.updated_at])),
  };
});

export const loadMyProjects = cache(async (): Promise<ProjectSummary[]> => {
  const [{ me }, { projects, hidden }] = await Promise.all([requireMember(), loadAllProjects()]);
  const roles = new Map(me?.projects.map((p) => [p.slug, p.role]));
  return projects
    .filter((p) => roles.has(p.slug))
    .map((p) => ({ slug: p.slug, title: p.title, status: p.status, role: roles.get(p.slug) ?? "", mark: p.mark ?? null, hidden: hidden.has(p.slug) }));
});

/** Letzte Changelog-Einträge aller Projekte. Öffentlich. */
export const loadRecentUpdates = cache(async (): Promise<UpdateSummary[]> => {
  const [{ me }, updates, { projects }] = await Promise.all([requireMember(), getRecentUpdates(5), loadAllProjects()]);
  const mine = new Set(me?.projects.map((p) => p.slug));
  const all = canAccess(me, "projekte");
  return updates.map((u) => ({
    id: u.id,
    project: projects.find((p) => p.slug === u.projectSlug)?.title ?? u.projectSlug,
    title: u.title,
    version: u.version,
    at: u.publishedAt,
    author: u.author?.name ?? null,
    href: all || mine.has(u.projectSlug) ? `/dashboard/projekte/${u.projectSlug}#changelog` : `/projekte/${u.projectSlug}`,
  }));
});

// ─────────────────────────────────────────────
// Übersicht: Dienste, Game-Server, Kanäle, Bot
// ─────────────────────────────────────────────

type CheckRow = { service: string; ok: boolean; latency_ms: number | null; detail: string };

// Letzte Prüfung pro Dienst. Steht öffentlich auf /status, darf also geteilt werden.
const latestChecks = unstable_cache(
  async (): Promise<CheckRow[]> => {
    const { data, error } = await createPublicClient()
      .from("status_checks")
      .select("service, ok, latency_ms, detail")
      .gte("checked_at", new Date(Date.now() - 10 * 60_000).toISOString())
      .order("checked_at", { ascending: false })
      .limit(SERVICES.length * 10);
    // Werfen, damit ein Fehler nicht im Cache landet
    if (error) throw new Error(error.message);
    const seen = new Set<string>();
    return (data as CheckRow[]).filter((r) => !seen.has(r.service) && Boolean(seen.add(r.service)));
  },
  ["dashboard-status-now-v1"],
  { revalidate: 30 },
);

const watched = SERVICES.filter((s) => s.public && !s.planned);

export const loadServices = cache(async (): Promise<Loaded<ServiceNow[]>> => {
  if (!supabaseConfigured) return { ok: false, message: "Die Überwachung ist noch nicht eingerichtet." };
  const checks = await withTimeout(latestChecks(), 4000, null);
  if (!checks) return { ok: false, message: OFFLINE };
  return {
    ok: true,
    data: watched
      .filter((s) => s.check.type !== "game")
      .map((s) => {
        const c = checks.find((x) => x.service === s.id);
        return { id: s.id, name: s.name, group: s.group, state: !c ? "unknown" : c.ok ? "up" : "down", detail: c?.detail ?? "", latency: c?.latency_ms ?? null };
      }),
  };
});

const GAME_STATES: Record<string, GameNow["state"]> = { online: "online", starting: "starting", offline: "offline", stopping: "offline" };

export const loadGameServers = cache(async (): Promise<Loaded<GameNow[]>> => {
  const servers = await fetchGameServers({ next: { revalidate: 30 } });
  if (!servers) return { ok: false, message: "Der Statusdienst der Game-Server antwortet gerade nicht." };
  return {
    ok: true,
    data: watched.flatMap((s) => {
      if (s.check.type !== "game") return [];
      const g = servers[s.check.id];
      return [{ id: s.id, name: s.name, state: g ? (GAME_STATES[g.state] ?? "offline") : "unknown", players: g?.players ?? null, detail: g?.detail ?? "" }];
    }),
  };
});

const BRANDS = [
  { key: "sakuto", name: "Sakuto" },
  { key: "swizzly", name: "Swizzly" },
] as const;

export const loadChannels = cache(async (): Promise<Loaded<ChannelRow[]>> => {
  const rows = await Promise.all(
    BRANDS.map(async ({ key, name }): Promise<ChannelRow | null> => {
      const s = await withTimeout(getChannelStats(key), 6000, null);
      if (!s) return null;
      return {
        brand: name,
        views: s.views,
        followers: s.followers,
        at: s.at,
        channels: s.channels.map((c) => ({ platform: c.platform, url: c.url, followers: c.followers, views: c.views, stale: c.stale, at: c.at })),
      };
    }),
  );
  const data = rows.filter((r) => r !== null);
  if (!data.length) return { ok: false, message: "Die Plattformen antworten gerade zu langsam. Beim nächsten Laden sind die Zahlen meist da." };
  return { ok: true, data };
});

export async function loadBot(): Promise<Loaded<BotSummary> | null> {
  const { user, me } = await requireMember();
  if (!canAccess(me, "bot")) return null;
  const who = user.email ?? user.id;
  try {
    const health = await botFetch<Health>("/api/site/health", { user: who, timeoutMs: 4000 });
    const guild = pickGuild(health.guilds);
    if (!guild) return { ok: false, message: "Der Bot läuft, ist aber auf keinem Server." };
    const { stats } = await botFetch<Overview>(`/api/site/overview?g=${guild.id}`, { user: who, timeoutMs: 4000 });
    return {
      ok: true,
      data: { guild: guild.name, version: health.version, members: stats.members, inVoice: stats.in_voice, counting: stats.counting, wordchain: stats.wordchain },
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : "Der Bot ist gerade nicht erreichbar." };
  }
}
