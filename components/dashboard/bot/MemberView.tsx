import type { ReactNode } from "react";
import { memberRole, setMemberRank, setMemberVoice, setMemberXp } from "@/app/dashboard/bot/actions";
import { Stats } from "@/components/dashboard/bot/Parts";
import { Block } from "@/components/dashboard/ui/Page";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";
import { fmtDuration, fmtNum, type MemberDetail } from "@/lib/bot-types";

const Line = ({ action, children }: { action: (form: FormData) => Promise<void>; children: ReactNode }) => (
  <form action={action} className="flex flex-wrap items-end gap-2">{children}</form>
);
const Field = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
  <div className="min-w-[10rem] flex-1">
    <label htmlFor={id} className="dash-label">{label}</label>
    {children}
  </div>
);

export default function MemberView({ d, guildId }: { d: MemberDetail; guildId: string }) {
  const pct = d.progress.xp_next ? Math.round((d.progress.xp_in / d.progress.xp_next) * 100) : 100;
  const hidden = (
    <>
      <input type="hidden" name="g" value={guildId} />
      <input type="hidden" name="u" value={d.id} />
    </>
  );

  return (
    <div className="dash-in">
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={d.avatar} alt="" width={56} height={56} className="h-14 w-14 rounded-full bg-raised object-cover" />
        <div>
          <h2 className="font-display text-xl font-bold tracking-[-0.02em]">{d.name}</h2>
          <p className="nums text-sm text-muted">{d.rank ? `${d.rank}, ` : ""}ID {d.id}</p>
        </div>
      </div>

      <div className="mt-8">
        <Stats
          items={[
            { label: "Level", value: fmtNum(d.level) },
            { label: "XP", value: fmtNum(d.xp) },
            { label: "Nachrichten", value: fmtNum(d.messages) },
            { label: "Voice-Zeit", value: fmtDuration(d.seconds) },
          ]}
        />
      </div>

      <div className="mt-8">
        <p className="flex justify-between gap-4 text-sm text-muted">
          <span>Fortschritt zu Level {d.level + 1}</span>
          <span className="nums">{fmtNum(d.progress.xp_in)} von {fmtNum(d.progress.xp_next)} XP</span>
        </p>
        <div className="mt-2 h-1 bg-line" role="progressbar" aria-label={`Fortschritt zu Level ${d.level + 1}`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-aqua" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="mt-8 grid items-start gap-5 xl:grid-cols-2">
        <Block title="XP bearbeiten">
          <p className="text-muted">Eine Änderung prüft auch gleich den Rang.</p>
          <div className="mt-4 flex flex-col gap-5">
            <Line action={setMemberXp}>
              {hidden}
              <input type="hidden" name="mode" value="set" />
              <Field id="setxp" label="XP setzen auf">
                <input id="setxp" name="value" type="number" required min={0} placeholder={String(d.xp)} className="dash-input nums" />
              </Field>
              <SubmitButton busy="Setzt…">Setzen</SubmitButton>
            </Line>
            <Line action={setMemberXp}>
              {hidden}
              <input type="hidden" name="mode" value="add" />
              <Field id="addxp" label="XP dazugeben oder abziehen">
                <input id="addxp" name="value" type="number" required placeholder="z.B. 500 oder -200" className="dash-input nums" />
              </Field>
              <SubmitButton>Anwenden</SubmitButton>
            </Line>
          </div>
        </Block>

        <Block title="Voice-Zeit setzen">
          <p className="text-muted">Aktuell {fmtDuration(d.seconds)}.</p>
          <div className="mt-4">
            <Line action={setMemberVoice}>
              {hidden}
              <Field id="hours" label="Stunden">
                <input id="hours" name="hours" type="number" required min={0} step="0.1" placeholder={(d.seconds / 3600).toFixed(1)} className="dash-input nums" />
              </Field>
              <SubmitButton busy="Setzt…">Setzen</SubmitButton>
            </Line>
          </div>
        </Block>

        <Block title="Rang setzen">
          <p className="text-muted">Vergibt den Rang und entfernt die alten Rang-Rollen.</p>
          <div className="mt-4">
            <Line action={setMemberRank}>
              {hidden}
              <Field id="rank" label="Rang">
                <select id="rank" name="role_id" className="dash-input">
                  {d.rank_options.map((r) => <option key={r.role_id} value={r.role_id}>{r.label}</option>)}
                </select>
              </Field>
              <SubmitButton busy="Vergibt…">Vergeben</SubmitButton>
            </Line>
          </div>
        </Block>

        <Block title="Rollen">
          <p className="text-muted">{d.roles.length ? d.roles.map((r) => r.name).join(", ") : "Keine Rollen."}</p>
          <div className="mt-4">
            <Line action={memberRole}>
              {hidden}
              <Field id="role" label="Rolle">
                <select id="role" name="role_id" className="dash-input">
                  {d.assignable_roles.map((r) => <option key={r.id} value={r.id}>{r.has ? "✓ " : ""}{r.name}</option>)}
                </select>
              </Field>
              <SubmitButton name="op" value="add" busy="Gibt…">Geben</SubmitButton>
              <SubmitButton name="op" value="remove" busy="Entzieht…">Entziehen</SubmitButton>
            </Line>
          </div>
        </Block>
      </div>
    </div>
  );
}
