import { Ranking, Stats } from "@/components/dashboard/bot/Parts";
import { fmtDuration, fmtNum, type GlobalBoard } from "@/lib/bot-types";

// Ranglisten über alle Server zusammen. Aktionen gibt es hier keine, die gehören zu einem einzelnen Server.
export default function GlobalView({ data }: { data: GlobalBoard }) {
  return (
    <div className="dash-in">
      <Stats items={[{ label: "Voice gesamt, alle Server", value: fmtDuration(data.voice_total_seconds) }]} />
      <div className="mt-12 grid gap-x-16 gap-y-12 xl:grid-cols-2">
        <Ranking title="Top XP, global" people={data.top_xp} value={(p) => `Level ${p.level}, ${fmtNum(p.xp)} XP`} />
        <Ranking title="Top Voice, global" people={data.top_voice} value={(p) => fmtDuration(p.seconds)} />
      </div>
    </div>
  );
}
