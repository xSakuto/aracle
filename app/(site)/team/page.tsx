import TeamDirectory from "@/components/TeamDirectory";
import { getTeam } from "@/lib/team";

export const revalidate = 60;

export const metadata = {
  alternates: { canonical: "/team" },
  title: "Team",
  description: "Die Leute hinter Aracle und woran sie arbeiten.",
};

export default async function TeamPage() {
  const team = await getTeam();
  return (
    <div className="wrap pb-[var(--section)] pt-24 md:pt-28">
      <header className="grid gap-x-8 gap-y-5 md:grid-cols-12 md:items-end">
        <h1 className="mega md:col-span-7" data-split="load">The people.</h1>
        <p className="lead max-w-[36ch] text-ink/85 md:col-span-5" data-rise style={{ ["--i" as string]: 2 }}>
          Eine kleine Truppe aus dem Glarnerland. Alle haben ihren eigenen Bereich, und wenn es irgendwo klemmt, helfen wir einander.
        </p>
      </header>
      <TeamDirectory members={team} />
    </div>
  );
}
