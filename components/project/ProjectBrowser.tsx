"use client";

import Link from "next/link";
import { useState } from "react";
import { PILLARS, projectHref, type Pillar, type Project } from "@/data/projects";

type Cell = { s: number; r?: number; h?: string; m?: 1 | 2; lead?: boolean };

// Das Mosaik: Reihenfolge und Grösse auf zwölf Spalten. m = Spalten auf dem Handy (von zwei).
const MOSAIC: Record<string, Cell> = {
  "beer-game": { s: 12, h: "clamp(24rem, 39vw, 44rem)", m: 2, lead: true },
  highside: { s: 7, h: "clamp(20rem, 32vw, 36rem)", m: 2 },
  "aracle-cloud-hosting": { s: 5, h: "clamp(20rem, 32vw, 36rem)", m: 2 },
  swizzly: { s: 5, r: 2 },
  milvia: { s: 7, h: "clamp(17rem, 25vw, 28rem)" },
  araclesmp: { s: 7, h: "clamp(17rem, 25vw, 28rem)", m: 2 },
  sakuto: { s: 4, h: "clamp(17rem, 25vw, 28rem)" },
  "zelda-de-server": { s: 4, h: "clamp(17rem, 25vw, 28rem)" },
  "all-the-clients": { s: 4, h: "clamp(17rem, 25vw, 28rem)", m: 2 },
  rexusmods: { s: 7, h: "clamp(18rem, 28vw, 32rem)" },
  "aracle-living": { s: 5, h: "clamp(18rem, 28vw, 32rem)" },
};
const ORDER = Object.keys(MOSAIC);

// Farbe der Marke, erscheint beim Überfahren
const TONE: Record<string, string> = {
  "beer-game": "#e0943a", highside: "#00ffff", "aracle-cloud-hosting": "#5fe0a0", swizzly: "#ffb547",
  milvia: "#b9c98a", araclesmp: "#7ccf4a", sakuto: "#b79cff", "zelda-de-server": "#3fe0c5",
  "all-the-clients": "#7fc4ff", rexusmods: "#ff4b3e", "aracle-living": "#d8c3a5",
};

/** Raster ohne Löcher: je nach Rest ein, zwei oder vier breitere Bilder zuerst. */
function evenCell(i: number, n: number): Cell {
  const h = "clamp(18rem, 28vw, 32rem)";
  const m = n % 2 === 1 && i === 0 ? 2 : 1;
  if (n === 1) return { s: 12, h: "clamp(24rem, 39vw, 44rem)", m: 2, lead: true };
  const wide = n % 3 === 0 ? 0 : n % 3 === 1 ? 4 : 2;
  return { s: i < wide ? 6 : 4, h, m };
}

const rank = (p: Project) => (ORDER.indexOf(p.slug) + 1 || ORDER.length + 1);
const over = (p: Project) => p.status === "Eingestellt" || p.status === "Pausiert";

function Tile({ project: p, cell, stat, eager }: { project: Project; cell: Cell; stat?: string; eager: boolean }) {
  const logo = p.markTile ?? p.mark;
  const big = cell.m === 2;
  return (
    <Link href={projectHref(p)} className="show-tile">
      {p.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={p.coverImage}
          alt=""
          loading={eager ? "eager" : "lazy"}
          fetchPriority={cell.lead ? "high" : undefined}
          decoding="async"
          style={p.coverPosition ? { objectPosition: p.coverPosition } : undefined}
          className="show-img absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[72%] bg-gradient-to-t from-[#080809]/95 via-[#080809]/50 to-transparent" />

      {p.status !== "Aktiv" && (
        <p className="small absolute left-4 top-4 rounded-full bg-[#080809]/75 px-3 py-1 lg:left-6 lg:top-6">{p.status}</p>
      )}

      <div className="absolute inset-x-0 bottom-0 p-4 lg:p-6">
        <h2 className={logo ? "sr-only" : "text-[clamp(1.375rem,1rem+1.5vw,2.5rem)] leading-none tracking-[-0.035em]"}>{p.title}</h2>
        {logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo}
            alt=""
            loading={eager ? "eager" : "lazy"}
            className={`h-auto w-auto bg-transparent object-contain object-left-bottom ${
              cell.lead ? "max-h-32 max-w-[60%] lg:max-h-48 lg:max-w-[24rem]" : `max-h-14 lg:max-h-20 ${big ? "max-w-[55%]" : "max-w-[85%]"} lg:max-w-[13rem]`
            }`}
          />
        )}
        <div className="mt-3 flex items-end justify-between gap-6">
          <div className="min-w-0">
            {/* Ein Signet allein sagt den Namen nicht, auf kleinen Kacheln fehlt zudem der Satz */}
            {logo && (EMBLEM.has(p.slug) || !big) && (
              <p aria-hidden className={`mb-1 font-semibold ${EMBLEM.has(p.slug) ? "lg:text-[1.25rem]" : "lg:hidden"}`}>{p.title}</p>
            )}
            <p className={`max-w-[46ch] text-ink/90 lg:block ${big ? "" : "hidden"} ${cell.lead ? "lg:text-[1.25rem] lg:leading-snug" : "text-[0.9375rem] lg:text-base"}`}>{p.shortDescription}</p>
            {stat && <p className="nums mt-1.5 text-[0.9375rem] font-medium" style={{ color: TONE[p.slug] }}>{stat}</p>}
          </div>
          <span aria-hidden className="show-more hidden shrink-0 text-[1.5rem] leading-none lg:block" style={{ color: TONE[p.slug] }}>→</span>
        </div>
      </div>
      <span aria-hidden className="show-line" />
    </Link>
  );
}

// Logos ohne lesbaren Namen
const EMBLEM = new Set(["milvia", "zelda-de-server", "sakuto"]);

// Alle Projekte als Showroom. Ohne Filter das feste Mosaik, mit Filter ein gleichmässiges Raster.
export default function ProjectBrowser({ projects, stats = {} }: { projects: Project[]; stats?: Record<string, string> }) {
  const [pillar, setPillar] = useState<Pillar | null>(null);

  const live = projects.filter((p) => !over(p)).sort((a, b) => rank(a) - rank(b));
  const archive = projects.filter(over);
  const used = PILLARS.filter((pl) => live.some((p) => p.pillar === pl));
  const shown = pillar ? live.filter((p) => p.pillar === pillar) : live;

  // Das Mosaik geht nur auf, wenn alle Plätze belegt sind. Neue Projekte hängen als Raster hinten an.
  const complete = !pillar && ORDER.every((slug) => live.some((p) => p.slug === slug));
  const extra = shown.length - ORDER.length;
  const cellFor = (p: Project, i: number) =>
    complete ? (MOSAIC[p.slug] ?? evenCell(i - ORDER.length, extra)) : evenCell(i, shown.length);

  return (
    <>
      <div role="group" aria-label="Nach Bereich filtern" className="-mx-[var(--margin)] flex gap-7 overflow-x-auto px-[var(--margin)] [scrollbar-width:none]">
        {[null, ...used].map((pl) => (
          <button key={pl ?? "alle"} type="button" aria-pressed={pillar === pl} onClick={() => setPillar(pl)} className="show-filter font-medium">
            {pl ?? "Alle"}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{shown.length} {shown.length === 1 ? "Projekt" : "Projekte"} angezeigt</p>

      <ul key={pillar ?? "alle"} className="show-grid show-swap mt-4">
        {shown.map((p, i) => {
          const c = cellFor(p, i);
          return (
            <li
              key={p.slug}
              data-wide={c.m === 2 || undefined}
              data-lead={c.lead || undefined}
              className="show-cell"
              style={{ ["--s" as string]: c.s, ["--r" as string]: c.r ?? 1, ["--h" as string]: c.h ?? "100%", ["--m" as string]: c.m ?? 1, ["--tone" as string]: TONE[p.slug] ?? "var(--color-aqua)", ["--i" as string]: Math.min(i, 5) }}
            >
              <Tile project={p} cell={c} stat={stats[p.slug]} eager={i < 3} />
            </li>
          );
        })}
      </ul>

      {!pillar && archive.length > 0 && (
        <section aria-labelledby="archiv-title" className="mt-16 md:mt-24">
          <h2 id="archiv-title" className="text-[1.25rem]">Nicht mehr aktiv</h2>
          <ul className="mt-4 border-b border-line">
            {archive.map((p) => (
              <li key={p.slug}>
                <Link href={projectHref(p)} className="grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-line py-4 text-ink/80 transition-colors hover:text-ink focus-visible:text-ink active:opacity-70 md:grid-cols-[14rem_1fr_auto]">
                  <span className="font-medium">{p.title}</span>
                  <span className="small col-span-2 row-start-2 text-muted md:col-span-1 md:col-start-2 md:row-start-1">{p.shortDescription}</span>
                  <span className="small nums text-muted">{p.year} bis {p.timeline.at(-1)?.date ?? p.year}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
