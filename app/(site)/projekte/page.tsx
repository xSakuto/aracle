import "@/components/project/projects.css";
import Link from "next/link";
import ProjectBrowser from "@/components/project/ProjectBrowser";
import { getChannelStats } from "@/lib/channels";
import { getProjects } from "@/lib/projects";
import { formatStat, getHeadlineStats } from "@/lib/stats";

export const revalidate = 60;

export const metadata = {
  alternates: { canonical: "/projekte" },
  title: "Projekte",
  description: "Die Projekte von Aracle: Beer Game, Highside, Aracle Cloud, Swizzly und mehr. Sie zeigen, was wir auch für dich umsetzen können.",
};

// Projekte als Showroom: kurzer Kopf, dann sofort die Bilder.
export default async function ProjektePage() {
  const [projects, headline, sakuto, swizzly] = await Promise.all([
    getProjects(),
    getHeadlineStats(),
    getChannelStats("sakuto"),
    getChannelStats("swizzly"),
  ]);
  const stats = Object.fromEntries(
    Object.entries(headline).map(([slug, s]) => [slug, `${formatStat(s.value, true)} ${s.label}`]),
  );
  stats.sakuto = `${formatStat(sakuto.views, true)} Aufrufe`;
  stats.swizzly = `${formatStat(swizzly.views, true)} Aufrufe`;

  return (
    <div className="wrap pb-[var(--section)] pt-24 md:pt-28">
      <header className="grid gap-x-8 gap-y-5 pb-8 md:grid-cols-12 md:items-end md:pb-10">
        <h1 className="mega md:col-span-7" data-split="load">Our work.</h1>
        <p className="lead max-w-[36ch] text-ink/85 md:col-span-5" data-rise style={{ ["--i" as string]: 2 }}>
          Das haben wir alles selbst auf die Beine gestellt. Genauso packen wir auch bei deinem Projekt mit an.
        </p>
      </header>

      <ProjectBrowser projects={projects} stats={stats} />

      <section aria-labelledby="anfrage-title" className="mt-[var(--section)] flex flex-wrap items-end justify-between gap-x-10 gap-y-7">
        <div>
          <h2 id="anfrage-title" className="display" data-split>Yours next?</h2>
          <p className="lead mt-5 max-w-[38ch] text-ink/80">Erzähl uns, was du im Kopf hast. Wir schauen zusammen, was möglich ist, und sagen dir ehrlich, wenn es nicht passt.</p>
        </div>
        <Link href="/kontakt" className="btn">Projekt anfragen</Link>
      </section>
    </div>
  );
}
