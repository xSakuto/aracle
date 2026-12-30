import "@/components/apply/apply.css";
import Link from "next/link";
import ApplyFlow from "@/components/apply/ApplyFlow";
import DuoPortrait from "@/components/DuoPortrait";
import { APPLY_ROLES } from "@/data/apply";
import { getTeam } from "@/lib/team";

export const metadata = {
  alternates: { canonical: "/apply" },
  title: "Mitmachen",
  description: "Aracle sucht Leute für Programmierung, Grafik, Webdesign, Moderation und Community-Management. Bewirb dich direkt.",
};

// Mitmachen: das Team in einer Reihe mit einem freien Platz, dann Bereich wählen und bewerben.
export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ bereich?: string }> }) {
  const [{ bereich }, all] = await Promise.all([searchParams, getTeam()]);
  const team = all.filter((m) => m.listed).slice(0, 5);
  const role = APPLY_ROLES.some((r) => r.key === bereich) ? bereich : undefined;

  return (
    <div className="wrap pb-[var(--section)] pt-24 md:pt-28">
      <header>
        <div className="grid gap-x-8 gap-y-5 md:grid-cols-12 md:items-end">
          <h1 className="mega md:col-span-7" data-split="load">Join Aracle.</h1>
          <p className="lead max-w-[36ch] text-ink/85 md:col-span-5" data-rise style={{ ["--i" as string]: 2 }}>
            Du designst, programmierst oder packst gern mit an? Dann bist du bei uns richtig. Was wir bauen, geht am Ende auch wirklich online.
          </p>
        </div>

        <ul
          className="apply-row mt-9 grid grid-cols-4 gap-2 md:mt-12 md:grid-cols-[repeat(var(--n),minmax(0,1fr))] md:gap-4"
          style={{ ["--n" as string]: team.length + 1 }}
        >
          {team.map((m, i) => (
            <li key={m.id} data-rise style={{ ["--i" as string]: i + 2 }}>
              <Link href={`/team/${m.slug}`} className="duo-host group block active:opacity-80">
                <DuoPortrait name={m.name} photo={m.photo} accent={m.accent} sizes="(min-width: 768px) 25vw, 25vw" className="rounded-[var(--radius)]" />
                <span className="mt-2.5 block truncate text-[0.875rem] font-medium transition-colors group-hover:text-aqua md:text-base">{m.name.split(" ")[0]}</span>
                <span className="small hidden text-muted md:block">{m.role}</span>
              </Link>
            </li>
          ))}
          <li data-rise style={{ ["--i" as string]: team.length + 2 }}>
            <a href="#bewerbung" className="group block">
              <span className="you-slot grid aspect-[4/5] place-items-center rounded-[var(--radius)] border border-dashed border-ink/35">
                <span className="font-[family-name:var(--font-display)] text-[clamp(1.5rem,5vw,4.5rem)] font-bold tracking-[-0.04em] text-aqua">Du?</span>
              </span>
              <span className="mt-2.5 block truncate text-[0.875rem] font-medium transition-colors group-hover:text-aqua md:text-base">Dein Platz</span>
              <span className="small hidden text-muted md:block">Noch frei</span>
            </a>
          </li>
        </ul>
      </header>

      <ApplyFlow defaultRole={role} />
    </div>
  );
}
