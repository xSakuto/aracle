import type { ReactNode } from "react";
import Icon, { type IconName } from "@/components/dashboard/ui/Icon";
import { Bone } from "@/components/dashboard/ui/Skeleton";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { count, num } from "@/lib/dashboard/format";
import type { ChannelRow, GameNow, InquirySummary, Loaded, ProjectSummary, ServiceNow } from "@/lib/dashboard/types";

// Die vier Zahlen, die man beim Öffnen als Erstes wissen will. Der Balken zeigt,
// woraus sich die Zahl zusammensetzt. Er ist nur Zugabe, alles steht auch als Text da.

type PartTone = "ink" | "mid" | "low" | "danger";
const PART: Record<PartTone, string> = { ink: "bg-ink", mid: "bg-ink/45", low: "bg-ink/15", danger: "bg-danger" };
interface Part {
  n: number;
  tone: PartTone;
}

export const KpiStrip = ({ children }: { children: ReactNode }) => <div className="dash-kpis">{children}</div>;

function Kpi({ icon, label, value, unit, sub, alert = false, parts = [], href }: {
  icon: IconName;
  label: string;
  /** null: gerade nicht ladbar */
  value: string | null;
  unit?: string;
  sub: string;
  alert?: boolean;
  parts?: Part[];
  href?: string;
}) {
  const shown = parts.filter((p) => p.n > 0);
  const body = (
    <>
      <span className="flex items-center gap-2 text-[0.8125rem] text-muted">
        <Icon name={icon} className="h-4 w-4" />
        {label}
      </span>
      <span className="nums mt-3 block font-display text-[clamp(1.5rem,1.2rem+0.9vw,2rem)] font-bold leading-none tracking-[-0.03em]">
        {value ?? <span className="text-muted">Keine Daten</span>}
        {value !== null && unit && <span className="ml-1.5 font-sans text-sm font-normal tracking-normal text-muted">{unit}</span>}
      </span>
      <span aria-hidden className="mt-4 flex h-1 gap-0.5">
        {shown.length ? shown.map((p, i) => <span key={i} className={`rounded-full ${PART[p.tone]}`} style={{ flexGrow: p.n }} />) : <span className="grow rounded-full bg-ink/10" />}
      </span>
      <span className={`mt-2.5 block text-[0.8125rem] leading-snug ${alert ? "text-danger" : "text-muted"}`}>{sub}</span>
    </>
  );
  return href ? <WaitLink href={href} className="dash-kpi dash-in">{body}</WaitLink> : <div className="dash-kpi dash-in">{body}</div>;
}

export function KpiSkeleton() {
  return (
    <div className="dash-kpi" role="status" aria-label="Kennzahl lädt">
      <Bone className="h-4 w-28" />
      <Bone className="mt-3 h-8 w-20" />
      <Bone className="mt-4 h-1 w-full" />
      <Bone className="mt-2.5 h-[1.125rem] w-32 max-w-full" />
    </div>
  );
}

const LATER = "Gerade nicht ladbar";

export function InquiriesKpi({ data }: { data: Loaded<InquirySummary[]> }) {
  const base = { icon: "inbox", label: "Offene Anfragen", href: "/dashboard/anfragen" } as const;
  if (!data.ok) return <Kpi {...base} value={null} sub={LATER} />;
  const fresh = data.data.filter((r) => r.status === "neu").length;
  const busy = data.data.length - fresh;
  return (
    <Kpi
      {...base}
      value={num(data.data.length)}
      sub={data.data.length ? `${num(fresh)} neu, ${num(busy)} in Bearbeitung` : "Niemand wartet auf Antwort"}
      parts={[{ n: fresh, tone: "ink" }, { n: busy, tone: "mid" }]}
    />
  );
}

export function ProjectsKpi({ rows }: { rows: ProjectSummary[] }) {
  const active = rows.filter((p) => p.status === "Aktiv").length;
  return (
    <Kpi
      icon="folder"
      label="Deine Projekte"
      href="/dashboard/projekte"
      value={num(rows.length)}
      sub={rows.length ? `${num(active)} davon aktiv` : "Noch keinem zugeordnet"}
      parts={[{ n: active, tone: "ink" }, { n: rows.length - active, tone: "low" }]}
    />
  );
}

export function ServicesKpi({ data, href }: { data: Loaded<ServiceNow[]>; href: string }) {
  if (!data.ok) return <Kpi icon="pulse" label="Dienste" href={href} value={null} sub={LATER} />;
  const n = (s: ServiceNow["state"]) => data.data.filter((x) => x.state === s).length;
  const [up, down, unknown] = [n("up"), n("down"), n("unknown")];
  return (
    <Kpi
      icon="pulse"
      label="Dienste"
      href={href}
      value={num(up)}
      unit={`von ${num(data.data.length)} laufen`}
      alert={down > 0}
      sub={down ? `${count(down, "Dienst antwortet", "Dienste antworten")} nicht` : unknown ? `${num(unknown)} ohne aktuelle Messung` : "Alles läuft"}
      parts={[{ n: up, tone: "ink" }, { n: unknown, tone: "low" }, { n: down, tone: "danger" }]}
    />
  );
}

export function GamesKpi({ data }: { data: Loaded<GameNow[]> }) {
  if (!data.ok) return <Kpi icon="game" label="Auf den Game-Servern" value={null} sub={LATER} />;
  const n = (s: GameNow["state"]) => data.data.filter((x) => x.state === s).length;
  const playing = data.data.reduce((a, g) => a + (g.players?.online ?? 0), 0);
  const [on, off] = [n("online"), n("offline")];
  return (
    <Kpi
      icon="game"
      label="Auf den Game-Servern"
      value={num(playing)}
      unit={playing === 1 ? "spielt gerade" : "spielen gerade"}
      sub={`${num(on)} von ${num(data.data.length)} Servern online`}
      parts={[{ n: on, tone: "ink" }, { n: data.data.length - on - off, tone: "low" }, { n: off, tone: "danger" }]}
    />
  );
}

export function ReachKpi({ data }: { data: Loaded<ChannelRow[]> }) {
  if (!data.ok) return <Kpi icon="eye" label="Aufrufe insgesamt" value={null} sub={LATER} />;
  const views = data.data.reduce((a, b) => a + b.views, 0);
  const followers = data.data.reduce((a, b) => a + b.followers, 0);
  return (
    <Kpi
      icon="eye"
      label="Aufrufe insgesamt"
      value={num(views)}
      sub={`${num(followers)} Follower auf ${data.data.map((b) => b.brand).join(" und ")}`}
      parts={data.data.map((b, i) => ({ n: b.views, tone: i ? "mid" : "ink" }))}
    />
  );
}
