import Link from "next/link";
import { projectHref, type Pillar, type Project } from "@/data/projects";

// Was Aracle ist, gleich unter dem Hero: vier Bereiche, je mit Projekten und einer echten Zahl.
const AREAS: { pillar: Pillar; title: string; text: string }[] = [
  {
    pillar: "Marken & Produkte",
    title: "Marken und Produkte",
    text: "Wir entwickeln eigene Marken, Apps und Spiele, vom Logo bis zum fertigen Produkt.",
  },
  {
    pillar: "Kanäle",
    title: "Content",
    text: "Wir filmen, schneiden und veröffentlichen auf eigenen Kanälen: Nintendo auf Sakuto, Motorrad auf Swizzly.",
  },
  {
    pillar: "Communitys & Server",
    title: "Communitys und Game-Server",
    text: "Wir betreiben Orte, an denen man sich trifft, auf Discord und in Minecraft.",
  },
  {
    pillar: "Cloud & Hosting",
    title: "Cloud und Hosting",
    text: "All das läuft auf eigener Hardware im Glarnerland, die wir selbst aufgebaut haben und warten.",
  },
];

export default function Pillars({ projects, figures }: { projects: Project[]; figures: Partial<Record<Pillar, string>> }) {
  return (
    <section aria-labelledby="was-title" className="wrap grid gap-x-8 gap-y-10 py-[var(--section)] md:grid-cols-12">
      <div className="md:col-span-4">
        <div className="md:sticky md:top-28">
          <h2 id="was-title" className="head max-w-[14ch]" data-split>Was hinter Aracle steckt.</h2>
          <p className="mt-5 max-w-[36ch] text-ink/80">
            Ein kleines Studio aus Glarus, das seine Ideen selbst umsetzt. Was wir dabei lernen, machen wir auch für
            Kunden: Websites, Branding, Video und Hosting.
          </p>
          <Link href="/kontakt" className="btn-quiet mt-7 inline-flex">Projekt anfragen</Link>
        </div>
      </div>
      <ul className="border-b border-line md:col-span-8">
        {AREAS.map((a) => {
          const items = projects.filter((p) => p.pillar === a.pillar && (p.status === "Aktiv" || p.status === "In Entwicklung"));
          return (
            <li key={a.pillar} data-reveal className="grid gap-x-8 gap-y-3 border-t border-line py-8 lg:grid-cols-[1fr_1.15fr]">
              <div>
                <h3 className="text-[clamp(1.375rem,1.1rem+1vw,2rem)] font-[600] leading-[1.1] tracking-[-0.03em]">{a.title}</h3>
                {figures[a.pillar] && <p className="nums mt-2 font-medium text-aqua">{figures[a.pillar]}</p>}
              </div>
              <div>
                <p className="max-w-[46ch] text-ink/80">{a.text}</p>
                <ul className="mt-3 flex flex-wrap gap-x-5">
                  {items.map((p) => (
                    <li key={p.slug}>
                      <Link href={projectHref(p)} className="link-under inline-flex min-h-10 items-center font-medium">{p.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
