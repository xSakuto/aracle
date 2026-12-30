import { IncidentNote, ReviewButtons, TestAlert, type Review } from "@/components/dashboard/StatusTools";
import { Block, PageHead, Problem, State, type Tone } from "@/components/dashboard/ui/Page";
import { SERVICES } from "@/data/status";
import { dateTime } from "@/lib/dashboard/format";
import { requireAdmin } from "@/lib/session";
import { configuredChannels, duration } from "@/lib/status/alerts";
import { HEAD } from "./head";

export const metadata = { title: HEAD.title };

type Row = { id: number; service: string; started_at: string; resolved_at: string | null; detail: string; note: string; review: Review };

const REVIEW: Record<Review, { text: string; tone: Tone }> = {
  pending: { text: "Zu prüfen", tone: "glow" },
  confirmed: { text: "Bestätigt, öffentlich", tone: "danger" },
  rejected: { text: "Fehlalarm, verborgen", tone: "muted" },
};

const nameOf = Object.fromEntries(SERVICES.map((s) => [s.id, s.name]));

function Incident({ r, others = [] }: { r: Row; others?: string[] }) {
  return (
    <li className="py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <p>{nameOf[r.service] ?? r.service}</p>
        <State tone={REVIEW[r.review].tone}>{REVIEW[r.review].text}</State>
      </div>
      <p className="nums mt-0.5 text-sm text-muted">
        {dateTime(r.started_at)}, <span className={r.resolved_at ? "" : "text-danger"}>{r.resolved_at ? `behoben nach ${duration(r.started_at, r.resolved_at)}` : "antwortet noch nicht"}</span>
        {r.detail && `, ${r.detail}`}
      </p>
      {others.length > 0 && (
        <p className="mt-1 text-sm text-muted">Zur selben Zeit gemeldet: {others.join(", ")}. Oft ein Netzproblem beim Hoster.</p>
      )}
      {r.review === "confirmed" && <IncidentNote id={r.id} note={r.note} />}
      <ReviewButtons id={r.id} review={r.review} />
    </li>
  );
}

export default async function StatusAdminPage() {
  const { supabase } = await requireAdmin();
  const channels = Object.entries(configuredChannels());
  const { data, error } = await supabase
    .from("status_incidents")
    .select("id, service, started_at, resolved_at, detail, note, review")
    .order("started_at", { ascending: false })
    .limit(40);
  const all = (data ?? []) as Row[];
  const pending = all.filter((r) => r.review === "pending");
  const decided = all.filter((r) => r.review !== "pending").slice(0, 20);
  // Mehrere Dienste zur selben Minute weg deutet auf ein Netzproblem hin, nicht auf den Dienst selbst
  const sameTime = (r: Row) => [
    ...new Set(
      all
        .filter((o) => o.id !== r.id && Math.abs(Date.parse(o.started_at) - Date.parse(r.started_at)) < 3 * 60_000)
        .map((o) => nameOf[o.service] ?? o.service),
    ),
  ];

  return (
    <>
      <PageHead {...HEAD} action={<a href="/status" target="_blank" className="dash-btn-quiet">Statusseite ansehen</a>} />
      <div className="flex flex-col gap-5">
        {error ? (
          <Problem title="Meldungen konnten nicht geladen werden">
            Falls die Tabelle noch fehlt: <code>supabase/2026-10-status.sql</code> einmal im Supabase SQL-Editor ausführen.
          </Problem>
        ) : (
          <Block title="Zu prüfen" note={pending.length || undefined}>
            {pending.length === 0 ? (
              <p className="py-3 text-muted">Keine offenen Meldungen.</p>
            ) : (
              <ul className="dash-rows">{pending.map((r) => <Incident key={r.id} r={r} others={sameTime(r)} />)}</ul>
            )}
          </Block>
        )}

        <Block title="Alarm-Kanäle">
          <ul className="dash-rows">
            {channels.map(([name, on]) => (
              <li key={name} className="flex min-h-12 items-center justify-between gap-4 py-2">
                {name}
                <State tone={on ? "aqua" : "muted"}>{on ? "Eingerichtet" : "Nicht eingerichtet"}</State>
              </li>
            ))}
          </ul>
          <div className="mt-5"><TestAlert /></div>
          <details className="mt-6">
            <summary className="dash-link w-fit cursor-pointer">Kanäle einrichten</summary>
            <p className="mt-4 text-muted">In Vercel unter Settings, Environment Variables setzen und neu deployen.</p>
            <dl className="mt-5 grid max-w-[60rem] gap-x-12 gap-y-6 md:grid-cols-2">
              <div>
                <dt>E-Mail</dt>
                <dd className="mt-1 text-muted"><code>STATUS_ALERT_EMAIL</code> = deine Adresse (mehrere mit Komma). Resend ist schon eingerichtet.</dd>
              </div>
              <div>
                <dt>WhatsApp</dt>
                <dd className="mt-1 text-muted">
                  Auf callmebot.com unter «WhatsApp API» die aktuelle Bot-Nummer als Kontakt speichern und ihr
                  «I allow callmebot to send me messages» schreiben.
                  Den Key aus der Antwort als <code>CALLMEBOT_APIKEY</code>, deine Nummer als <code>CALLMEBOT_PHONE</code> (z. B. +41791234567).
                </dd>
              </div>
              <div>
                <dt>Push aufs Handy</dt>
                <dd className="mt-1 text-muted">
                  App «ntfy» installieren, einen langen, zufälligen Kanalnamen abonnieren und ihn als <code>NTFY_TOPIC</code> setzen.
                  Kommt auch nachts durch, wenn du kritische Meldungen erlaubst.
                </dd>
              </div>
              <div>
                <dt>Discord</dt>
                <dd className="mt-1 text-muted"><code>STATUS_DISCORD_WEBHOOK</code> = Webhook-Adresse eines privaten Kanals. Hilft nicht, wenn Discord selbst weg ist.</dd>
              </div>
            </dl>
          </details>
        </Block>

        {!error && (
          <Block title="Entschieden" note={decided.length || undefined}>
            {decided.length === 0 ? (
              <p className="py-3 text-muted">Noch nichts entschieden.</p>
            ) : (
              <ul className="dash-rows">{decided.map((r) => <Incident key={r.id} r={r} />)}</ul>
            )}
          </Block>
        )}
      </div>
    </>
  );
}
