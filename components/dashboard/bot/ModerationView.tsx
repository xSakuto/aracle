import { deleteTicket } from "@/app/dashboard/bot/actions";
import { Block, State, type Tone } from "@/components/dashboard/ui/Page";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";
import type { Moderation } from "@/lib/bot-types";
import { dateTime } from "@/lib/dashboard/format";

const when = (ts: number) => dateTime(new Date(ts * 1000).toISOString());

const ACTION_TONE: Record<string, Tone> = {
  Ban: "danger",
  Kick: "glow",
  Timeout: "glow",
  Unban: "aqua",
  "Timeout entfernt": "aqua",
};

const STATUS: Record<string, { label: string; tone: Tone }> = {
  open: { label: "Offen", tone: "glow" },
  close_requested: { label: "Schliessung angefragt", tone: "glow" },
  closed: { label: "Geschlossen", tone: "muted" },
};

export default function ModerationView({ data, guildId }: { data: Moderation; guildId: string }) {
  return (
    <div className="dash-in flex flex-col gap-5">
      <Block title="Tickets" note={data.tickets.length || undefined}>
        {data.tickets.length === 0 ? (
          <p className="py-3 text-muted">Noch keine Tickets.</p>
        ) : (
          <ul className="dash-rows">
            {data.tickets.map((t) => {
              const s = STATUS[t.status] ?? { label: t.status, tone: "muted" as Tone };
              return (
                <li key={t.channel_id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="break-words">
                      <span className="nums mr-2.5 text-muted">#{t.number}</span>
                      {t.category}{t.subject && `: ${t.subject}`}
                    </p>
                    <p className="nums mt-0.5 text-sm text-muted">
                      Von {t.user_name}, {when(t.opened_ts)}{t.claimed_by && `, betreut von ${t.claimed_by}`}
                    </p>
                  </div>
                  <State tone={s.tone}>{s.label}</State>
                  <div className="flex items-center gap-5 text-sm">
                    {t.channel_exists ? (
                      <a href={`https://discord.com/channels/${guildId}/${t.channel_id}`} target="_blank" rel="noopener noreferrer" className="dash-link inline-flex min-h-10 items-center">
                        In Discord
                      </a>
                    ) : (
                      <span className="text-muted">Kanal weg</span>
                    )}
                    <form action={deleteTicket}>
                      <input type="hidden" name="g" value={guildId} />
                      <input type="hidden" name="channel_id" value={t.channel_id} />
                      <SubmitButton
                        confirm={`Ticket #${t.number} endgültig löschen (Kanal und Eintrag)?`}
                        busy="Löscht…"
                        className="min-h-10 text-danger underline-offset-4 hover:underline active:opacity-70"
                      >
                        Löschen
                      </SubmitButton>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Block>

      <Block title="Moderations-Log">
        <p className="text-muted">Die letzten 100 Bans, Kicks und Timeouts.</p>
        {data.actions.length === 0 ? (
          <p className="mt-4 text-muted">Noch keine Moderations-Aktionen geloggt. Der Bot braucht dafür das Recht «Audit-Log ansehen».</p>
        ) : (
          <ul className="dash-rows mt-3">
            {data.actions.map((a, i) => (
              <li key={`${a.ts}-${i}`} className="grid gap-x-6 gap-y-1 py-3 sm:grid-cols-[10rem_minmax(0,1fr)_auto]">
                <State tone={ACTION_TONE[a.action] ?? "muted"} className="self-start">{a.action}</State>
                <div className="min-w-0">
                  <p className="break-words">
                    {a.target_name ?? "Unbekannt"}
                    {a.target_id && <span className="nums ml-2 text-sm text-muted">{a.target_id}</span>}
                  </p>
                  <p className="mt-0.5 break-words text-sm text-muted">Von {a.moderator ?? "unbekannt"}, {a.reason ? `Grund: ${a.reason}` : "kein Grund angegeben"}</p>
                </div>
                <time className="nums text-sm text-muted">{when(a.ts)}</time>
              </li>
            ))}
          </ul>
        )}
      </Block>
    </div>
  );
}
