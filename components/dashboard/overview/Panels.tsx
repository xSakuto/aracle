import type { ReactNode } from "react";
import { topicOf } from "@/data/news";
import { Block, State, type Tone } from "@/components/dashboard/ui/Page";
import { Bone, RowsSkeleton } from "@/components/dashboard/ui/Skeleton";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { ago, date, dateShort, num } from "@/lib/dashboard/format";
import type {
  BotSummary,
  ChannelRow,
  GameNow,
  InquirySummary,
  Loaded,
  NewsState,
  NewsSummary,
  ProjectSummary,
  ServiceNow,
  UpdateSummary,
} from "@/lib/dashboard/types";

// Bereiche der Übersicht. Reine Ansichten: sie bekommen fertige Daten und wissen nichts von der Datenbank.

const Quiet = ({ children }: { children: ReactNode }) => <p className="py-3 text-muted">{children}</p>;

export const NEWS_STATE: Record<NewsState, { label: string; tone: Tone }> = {
  entwurf: { label: "Entwurf", tone: "muted" },
  geplant: { label: "Geplant", tone: "glow" },
  live: { label: "Veröffentlicht", tone: "aqua" },
};

export function InquiriesPanel({ data, now }: { data: Loaded<InquirySummary[]>; now: number }) {
  const link = { href: "/dashboard/anfragen", label: "Alle Anfragen" };
  if (!data.ok) return <Block title="Offene Anfragen" link={link}><Quiet>{data.message}</Quiet></Block>;
  const rows = data.data;
  return (
    <Block title="Offene Anfragen" note={rows.length || undefined} link={link} className="dash-in">
      {rows.length === 0 ? (
        <Quiet>Im Moment wartet niemand auf eine Antwort.</Quiet>
      ) : (
        <ul className="dash-rows">
          {rows.slice(0, 5).map((r) => (
            <li key={r.id}>
              <WaitLink href="/dashboard/anfragen" className="dash-row">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">
                    {r.name}
                    {r.company && <span className="ml-2 text-muted">{r.company}</span>}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-muted">{r.type}, {ago(r.createdAt, now)}</span>
                </span>
                <State tone={r.status === "neu" ? "glow" : "aqua"}>{r.status === "neu" ? "Neu" : "In Bearbeitung"}</State>
              </WaitLink>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

export function NewsPanel({ rows, error, canEdit }: { rows: NewsSummary[]; error?: string; canEdit: boolean }) {
  return (
    <Block title="News" link={canEdit ? { href: "/dashboard/news", label: "Alle News" } : { href: "/news", label: "Zur News-Seite" }} className="dash-in">
      {error && <Quiet>{error}</Quiet>}
      {rows.length === 0 && !error ? (
        <Quiet>Noch keine News vorhanden.</Quiet>
      ) : (
        <ul className="dash-rows">
          {rows.slice(0, 5).map((n) => (
            <li key={n.id}>
              <WaitLink href={n.href} className="dash-row">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{n.title}</span>
                  <span className="mt-0.5 block truncate text-sm text-muted">{topicOf(n.topic).label}, {dateShort(n.at)}</span>
                </span>
                <State tone={NEWS_STATE[n.state].tone}>{NEWS_STATE[n.state].label}</State>
              </WaitLink>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

const PLATFORM: Record<string, string> = { youtube: "YouTube", tiktok: "TikTok", twitch: "Twitch" };

export function ChannelsPanel({ data }: { data: Loaded<ChannelRow[]> }) {
  if (!data.ok) return <Block title="Kanäle"><Quiet>{data.message}</Quiet></Block>;
  return (
    <Block title="Kanäle" className="dash-in">
      <table className="dash-table">
        <thead>
          <tr>
            <th scope="col">Kanal</th>
            <th scope="col" className="num">Follower</th>
            <th scope="col" className="num">Aufrufe</th>
            <th scope="col" className="num max-sm:hidden">Stand</th>
          </tr>
        </thead>
        {data.data.map((b) => (
          <tbody key={b.brand} className="border-t border-line">
            <tr className="font-medium">
              <th scope="rowgroup" className="!py-3 !text-[0.9375rem] !font-medium !text-ink">{b.brand}</th>
              <td className="num">{num(b.followers)}</td>
              <td className="num">{num(b.views)}</td>
              <td className="max-sm:hidden" />
            </tr>
            {b.channels.map((c) => (
              <tr key={c.platform} className="text-sm">
                <td className="!py-2.5 !pl-4">
                  <a href={c.url} target="_blank" rel="noopener noreferrer" className="dash-link">{PLATFORM[c.platform] ?? c.platform}</a>
                </td>
                <td className="num !py-2.5 text-muted">{num(c.followers)}</td>
                <td className="num !py-2.5 text-muted">{c.views !== undefined ? num(c.views) : "Keine Angabe"}</td>
                <td className="num !py-2.5 text-muted max-sm:hidden">{c.stale ? dateShort(c.at) : "Aktuell"}</td>
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </Block>
  );
}

export const ChannelsSkeleton = () => <PanelSkeleton title="Kanäle" rows={5} />;

const SERVICE: Record<ServiceNow["state"], { label: string; tone: Tone }> = {
  up: { label: "Läuft", tone: "aqua" },
  down: { label: "Keine Antwort", tone: "danger" },
  unknown: { label: "Unbekannt", tone: "muted" },
};

export function ServicesPanel({ data, link }: { data: Loaded<ServiceNow[]>; link: { href: string; label: string } }) {
  return (
    <Block title="Dienste" link={link} className="dash-in">
      {!data.ok ? (
        <Quiet>{data.message}</Quiet>
      ) : (
        <ul className="dash-rows">
          {data.data.map((s) => (
            <li key={s.id} className="flex min-h-12 items-center justify-between gap-4 py-2">
              <span className="min-w-0">
                <span className="block truncate">{s.name}</span>
                {s.state === "down" && s.detail && <span className="block text-sm text-muted">{s.detail}</span>}
              </span>
              <span className="flex items-center gap-4">
                {s.latency !== null && s.state === "up" && <span className="nums hidden text-sm text-muted sm:block">{num(s.latency)} ms</span>}
                <State tone={SERVICE[s.state].tone}>{SERVICE[s.state].label}</State>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

const GAME: Record<GameNow["state"], { label: string; tone: Tone }> = {
  online: { label: "Online", tone: "aqua" },
  starting: { label: "Startet", tone: "glow" },
  offline: { label: "Offline", tone: "danger" },
  unknown: { label: "Unbekannt", tone: "muted" },
};

export function GamesPanel({ data }: { data: Loaded<GameNow[]> }) {
  const playing = data.ok ? data.data.reduce((a, g) => a + (g.players?.online ?? 0), 0) : 0;
  return (
    <Block title="Game-Server" note={data.ok ? (playing === 1 ? "1 spielt gerade" : `${num(playing)} spielen gerade`) : undefined} className="dash-in">
      {!data.ok ? (
        <Quiet>{data.message}</Quiet>
      ) : (
        <ul className="dash-rows">
          {data.data.map((g) => (
            <li key={g.id} className="flex min-h-12 items-center justify-between gap-4 py-2">
              <span className="min-w-0 truncate">{g.name}</span>
              <span className="flex items-center gap-4">
                {g.players && <span className="nums text-sm text-muted">{num(g.players.online)} von {num(g.players.max)}</span>}
                <State tone={GAME[g.state].tone}>{GAME[g.state].label}</State>
              </span>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

export function ProjectsPanel({ rows }: { rows: ProjectSummary[] }) {
  return (
    <Block title="Deine Projekte" note={rows.length || undefined} link={{ href: "/dashboard/projekte", label: "Zu den Projekten" }} className="dash-in">
      {rows.length === 0 ? (
        <Quiet>Du bist noch keinem Projekt zugeordnet. Das macht Joel im Team-Bereich.</Quiet>
      ) : (
        <ul className="dash-rows">
          {rows.map((p) => (
            <li key={p.slug}>
              <WaitLink href={`/dashboard/projekte/${p.slug}`} className="dash-row">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{p.title}</span>
                  {p.role && <span className="mt-0.5 block truncate text-sm text-muted">{p.role}</span>}
                </span>
                <State tone={p.hidden ? "glow" : p.status === "Aktiv" ? "aqua" : "muted"}>{p.hidden ? "Versteckt" : p.status}</State>
              </WaitLink>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

export function UpdatesPanel({ rows }: { rows: UpdateSummary[] }) {
  return (
    <Block title="Letzte Änderungen" className="dash-in">
      {rows.length === 0 ? (
        <Quiet>Noch keine Changelog-Einträge. Du schreibst sie auf der Seite eines Projekts.</Quiet>
      ) : (
        <ul className="dash-rows">
          {rows.map((u) => (
            <li key={u.id}>
              <WaitLink href={u.href} className="dash-row">
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{u.title}</span>
                  <span className="mt-0.5 block truncate text-sm text-muted">
                    {u.project}{u.version && ` ${u.version}`}{u.author && `, von ${u.author}`}
                  </span>
                </span>
                <span className="nums shrink-0 text-sm text-muted">{date(u.at)}</span>
              </WaitLink>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

export function BotPanel({ data }: { data: Loaded<BotSummary> }) {
  const link = { href: "/dashboard/bot", label: "Zum Bot" };
  if (!data.ok) return <Block title="Discord-Bot" link={link}><Quiet>{data.message}</Quiet></Block>;
  const b = data.data;
  const rows: [string, string, string?][] = [
    ["Mitglieder", num(b.members)],
    ["Im Voice", num(b.inVoice)],
    ["Counting", num(b.counting.streak), `Rekord ${num(b.counting.record)}`],
    ["Wortkette", num(b.wordchain.streak), `Rekord ${num(b.wordchain.record)}`],
  ];
  return (
    <Block title="Discord-Bot" note={[b.guild, b.version && `v${b.version}`].filter(Boolean).join(", ") || undefined} link={link} className="dash-in">
      <dl className="dash-rows">
        {rows.map(([label, value, sub], i) => (
          <div key={label} className={`flex min-h-12 items-center justify-between gap-4 py-2 ${i ? "border-t border-line/60" : ""}`}>
            <dt>{label}</dt>
            <dd className="nums">
              {sub && <span className="mr-4 text-sm text-muted">{sub}</span>}
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

/** Platzhalter für jeden Bereich mit Zeilen. Der Titel steht schon. */
export function PanelSkeleton({ title, rows = 4 }: { title: string; rows?: number }) {
  return (
    <Block title={title}>
      <RowsSkeleton rows={rows} />
    </Block>
  );
}

/** Zeilen ohne Unterzeile: Dienste, Game-Server, Bot */
export function SlimSkeleton({ title, rows = 4 }: { title: string; rows?: number }) {
  return (
    <Block title={title}>
      <ul className="dash-rows" role="status" aria-label={`${title}: lädt`}>
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="flex min-h-12 items-center justify-between gap-4 py-2">
            <Bone className="h-3.5 w-36" />
            <Bone className="h-3.5 w-20" />
          </li>
        ))}
      </ul>
    </Block>
  );
}
