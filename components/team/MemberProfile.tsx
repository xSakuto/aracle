import "@/components/team/profile.css";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import DuoPortrait from "@/components/DuoPortrait";
import SocialIcon from "@/components/SocialIcon";
import Markdown, { Inline } from "@/components/news/Markdown";
import ProfileTabs from "@/components/team/ProfileTabs";
import { pageColors } from "@/data/news-article";
import { badgesFor, socialHandle, yearsSince, type ProfilePage } from "@/data/profile-page";
import { SOCIAL_LABELS, type Social } from "@/data/socials";

export type Activity = { id: string; date: string; title: string; label: string; color?: string; href: string | null };

export interface ProfileData {
  name: string;
  role: string;
  bio: string;
  quote: string;
  accent: string;
  photo?: string;
  lead: boolean;
  socials: Social[];
  contactEmail?: string;
  location?: string;
  /** ISO-Datum */
  memberSince?: string;
  /** Nur gesetzt, wenn das Konto wirklich über den Discord-Login verknüpft ist */
  discord?: string;
  projects: { slug: string; title: string; role: string }[];
  news: number;
  updates: number;
  activity: Activity[];
  page: ProfilePage;
}

const monthYear = new Intl.DateTimeFormat("de-CH", { month: "long", year: "numeric", timeZone: "Europe/Zurich" });
const day = new Intl.DateTimeFormat("de-CH", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Zurich" });

/**
 * Ein Teamprofil, aufgebaut wie im Forum: Banner, Name mit Benutzertitel, links die Eckdaten,
 * rechts die Reiter. Alle Grössen hängen an der Breite des Profils selbst, darum stimmt auch
 * die schmale Vorschau im Dashboard.
 */
export default function MemberProfile({ m, tiles, lines, top }: {
  m: ProfileData;
  /** Fertige Kacheln der Projekte, nach Slug */
  tiles: Record<string, ReactNode>;
  /** Höhenlinien für den Kopf */
  lines?: ReactNode;
  /** Zeile über dem Namen, z.B. der Weg zurück */
  top?: ReactNode;
}) {
  const p = m.page;
  const d = p.design;
  const since = m.memberSince ? new Date(m.memberSince) : null;
  const years = since ? yearsSince(since) : 0;
  const pins = p.pins.filter((s) => tiles[s] && m.projects.some((x) => x.slug === s));
  const banner = d.kopf === "bild" && p.cover;
  const badges = p.an.abzeichen
    ? badgesFor({ lead: m.lead, since, projects: m.projects.length, news: m.news, updates: m.updates, discord: Boolean(m.discord) })
    : [];
  const stats = [
    [m.projects.length, m.projects.length === 1 ? "Projekt" : "Projekte"],
    [m.news, m.news === 1 ? "News-Beitrag" : "News-Beiträge"],
    [m.updates, m.updates === 1 ? "Änderung" : "Änderungen"],
  ].filter(([n]) => n) as [number, string][];

  const facts: [string, ReactNode][] = [
    // Ohne eigenen Titel steht die Rolle schon unter dem Namen
    ["Rolle", p.title ? m.role : ""],
    ...(since ? [["Dabei seit", <>{monthYear.format(since)}{years > 0 && <span className="text-muted"> ({years === 1 ? "1 Jahr" : `${years} Jahre`})</span>}</>] as [string, ReactNode]] : []),
    ...(m.location ? [["Ort", m.location] as [string, ReactNode]] : []),
    ...p.facts.map((f): [string, ReactNode] => [f.k, f.v]),
  ].filter(([, v]) => v) as [string, ReactNode][];

  // Rollen über alle Projekte, häufigste zuerst
  const roles = Object.entries(
    m.projects.reduce<Record<string, string[]>>((acc, x) => {
      (acc[x.role || m.role] ??= []).push(x.title);
      return acc;
    }, {}),
  ).filter(([role]) => role).sort((a, b) => b[1].length - a[1].length);

  const overview = (
    <div className="mp-stack">
      {m.bio ? <p className="mp-lead">{m.bio}</p> : <p className="text-muted">{m.name} hat noch nichts über sich geschrieben.</p>}
      {p.about && <div className="mp-about"><Markdown text={p.about} variant="article" /></div>}
      {m.quote && <blockquote className="mp-quote">«{m.quote}»</blockquote>}
      {pins.length > 0 && (
        <section>
          <h2 className="mp-h">Angeheftet</h2>
          <ul className="mp-tiles mp-pins">{pins.map((s) => <li key={s}>{tiles[s]}</li>)}</ul>
        </section>
      )}
      {p.tags.length > 0 && (
        <section>
          <h2 className="mp-h">Kann und mag</h2>
          <ul className="mp-tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      )}
      {p.an.zuletzt && m.activity.length > 0 && (
        <section>
          <h2 className="mp-h">Zuletzt</h2>
          <ActivityList items={m.activity.slice(0, 3)} />
        </section>
      )}
      {p.signature && <div className="mp-sign"><Markdown text={p.signature} variant="article" /></div>}
    </div>
  );

  const projects = m.projects.length ? (
    <ul className="mp-tiles">
      {m.projects.map((x) => tiles[x.slug] && (
        <li key={x.slug}>
          {tiles[x.slug]}
          {(x.role || m.role) && <p className="small mt-1 text-muted">{x.role || m.role}</p>}
        </li>
      ))}
    </ul>
  ) : (
    <p className="text-muted">Noch keinem Projekt zugeordnet.</p>
  );

  const all = [
    { id: "uebersicht", label: "Übersicht", content: overview },
    { id: "projekte", label: "Projekte", count: m.projects.length, content: projects },
    {
      id: "aktivitaet",
      label: "Aktivität",
      count: m.activity.length,
      content: m.activity.length ? <ActivityList items={m.activity} /> : <p className="text-muted">Noch keine News oder Änderungen von {m.name.split(" ")[0]}.</p>,
    },
  ];

  return (
    <article
      className="mp"
      data-kopf={banner ? "bild" : d.kopf === "bild" ? "ruhig" : d.kopf}
      data-foto={d.foto}
      data-look={d.look}
      data-schrift={d.schrift}
      style={pageColors(m.accent, d.grund) as CSSProperties}
    >
      <header className="mp-head">
        {banner && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.cover} alt="" className="mp-cover" fetchPriority="high" style={{ objectPosition: `${p.x}% ${p.y}%` }} />
        )}
        {d.kopf === "linien" && lines && <div aria-hidden className="mp-lines">{lines}</div>}
        <div className="mp-wrap">
          {top && <div className="mp-top">{top}</div>}
          <div className="mp-id">
            <div className="mp-photo duo-host"><DuoPortrait name={m.name || "?"} photo={m.photo} accent={m.accent} sizes="20rem" /></div>
            <div className="mp-name">
              <h1>{m.name || "Dein Name"}</h1>
              <p className="mp-title">{p.title || m.role}</p>
              {p.status && <p className="mp-status"><span aria-hidden />{p.status}</p>}
            </div>
            {m.contactEmail && <a href={`mailto:${m.contactEmail}`} className="btn-quiet mp-mail">Nachricht schreiben</a>}
          </div>
        </div>
      </header>

      <div className="mp-wrap mp-cols">
        <aside aria-label="Eckdaten" className="mp-side">
          <dl className="mp-facts">
            {facts.map(([k, v], i) => <div key={`${k}${i}`}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {p.an.zahlen && stats.length > 0 && (
            <dl className="mp-stats">{stats.map(([n, k]) => <div key={k}><dt>{k}</dt><dd className="nums">{n}</dd></div>)}</dl>
          )}
          {badges.length > 0 && (
            <section>
              <h2 className="mp-h">Abzeichen</h2>
              <ul className="mp-badges">{badges.map((b) => <li key={b.label} title={b.hint} data-strong={b.strong || undefined}>{b.label}</li>)}</ul>
            </section>
          )}
          <Accounts m={m} />
          {p.an.rollen && roles.length > 0 && (
            <section>
              <h2 className="mp-h">Rollen in Projekten</h2>
              <ul className="mt-3 space-y-3">
                {roles.map(([role, titles]) => (
                  <li key={role}>
                    <p className="font-medium">{role}</p>
                    <p className="small text-muted">{titles.join(", ")}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
        <div className="mp-main min-w-0"><ProfileTabs tabs={all} start={d.start} /></div>
      </div>
    </article>
  );
}

function Accounts({ m }: { m: ProfileData }) {
  const discord = m.page.an.discord ? m.discord : undefined;
  if (!m.socials.length && !m.page.accounts.length && !discord) return null;
  return (
    <section>
      <h2 className="mp-h">Accounts</h2>
      <ul className="mp-accounts">
        {discord && <Row icon={<SocialIcon type="discord" />} label="Discord" name={discord} note="Verknüpft" />}
        {m.socials.map((s) => <Row key={s.type + s.url} icon={<SocialIcon type={s.type} />} label={SOCIAL_LABELS[s.type]} name={socialHandle(s)} url={s.url} />)}
        {m.page.accounts.map((a, i) => <Row key={`${a.type}${i}`} icon={<b>{a.type[0]}</b>} label={a.type} name={a.name} url={a.url} />)}
      </ul>
    </section>
  );
}

function Row({ icon, label, name, url, note }: { icon: ReactNode; label: string; name: string; url?: string; note?: string }) {
  const inner = (
    <>
      <span aria-hidden className="mp-icon">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{name}</span>
        <span className="small block text-muted">{label}</span>
      </span>
      {note && <span className="small text-muted">{note}</span>}
      {url && <span aria-hidden className="mp-arrow">↗</span>}
    </>
  );
  return <li>{url ? <a href={url} target="_blank" rel="noopener noreferrer me">{inner}</a> : <div>{inner}</div>}</li>;
}

function ActivityList({ items }: { items: Activity[] }) {
  return (
    <ol className="mp-activity">
      {items.map((a) => {
        const inner = (
          <>
            <span className="small flex items-center gap-2 text-muted">
              {a.color && <span aria-hidden className="h-2 w-2 rounded-full border border-line" style={{ background: a.color }} />}
              {a.label}
            </span>
            <span className="min-w-0 font-medium"><Inline text={a.title} /></span>
            <time dateTime={a.date} className="small nums text-muted">{day.format(new Date(a.date))}</time>
          </>
        );
        return <li key={a.id}>{a.href ? <Link href={a.href}>{inner}</Link> : <div>{inner}</div>}</li>;
      })}
    </ol>
  );
}
