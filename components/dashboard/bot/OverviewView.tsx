import { resetGame, syncRanks } from "@/app/dashboard/bot/actions";
import { Ranking, Stats } from "@/components/dashboard/bot/Parts";
import { Block } from "@/components/dashboard/ui/Page";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";
import { fmtDuration, fmtNum, type Overview } from "@/lib/bot-types";

const GAMES = [
  { key: "counting", label: "Counting" },
  { key: "wordchain", label: "Wortkette" },
  { key: "oneword", label: "One Word" },
] as const;

export default function OverviewView({ data }: { data: Overview }) {
  const { stats, guild } = data;
  return (
    <div className="dash-in">
      <Stats
        items={[
          { label: "Mitglieder", value: fmtNum(stats.members) },
          { label: "Im Voice", value: fmtNum(stats.in_voice) },
          ...(guild.rank_type === "voice" ? [{ label: "Voice gesamt", value: fmtDuration(stats.voice_total_seconds) }] : []),
          ...GAMES.map((g) => ({ label: g.label, value: fmtNum(stats[g.key].streak), sub: `Rekord ${fmtNum(stats[g.key].record)}` })),
        ]}
      />

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        <Ranking title="Top XP" people={data.top_xp} value={(p) => `Level ${p.level}, ${fmtNum(p.xp)} XP`} />
        <Ranking title="Top Voice" people={data.top_voice} value={(p) => fmtDuration(p.seconds)} />

        <Block title="Ränge abgleichen">
          <p className="max-w-[34rem] text-muted">
            Prüft alle Mitglieder und korrigiert die Rang-Rollen. Das passiert sonst automatisch bei jeder Nachricht.
          </p>
          <form action={syncRanks} className="mt-4">
            <input type="hidden" name="g" value={guild.id} />
            <SubmitButton confirm="Alle Ränge aller Mitglieder prüfen und korrigieren?" busy="Gleicht ab…">Ränge synchronisieren</SubmitButton>
          </form>
        </Block>

        <Block title="Spiele zurücksetzen">
          <p className="max-w-[34rem] text-muted">Setzt die aktuelle Serie auf 0. Der Rekord bleibt erhalten.</p>
          <form action={resetGame} className="mt-4 flex flex-wrap gap-2">
            <input type="hidden" name="g" value={guild.id} />
            {GAMES.map((g) => (
              <SubmitButton key={g.key} name="game" value={g.key} confirm={`${g.label} zurücksetzen?`} busy="Setzt zurück…">{g.label}</SubmitButton>
            ))}
          </form>
        </Block>
      </div>
    </div>
  );
}
