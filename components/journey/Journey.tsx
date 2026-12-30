"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { JourneyStage } from "@/data/journey";
import { getProject, projectHref } from "@/data/projects";

export type JourneyImage = { id: string; src: string; position?: string; caption: string };

/**
 * Zehn Jahre als Bühne: links klebt ein Bild mit dem Jahr, rechts laufen die Kapitel.
 * Das Jahr auf der Bühne folgt dem Kapitel in der Bildmitte. Wer mit der Maus auf ein
 * Projekt zeigt, sieht dessen Bild. Jahre ohne eigenes Bild zeigen einen Glarner Gipfel.
 */
export default function Journey({
  stages,
  images,
  yearImage,
  ridges,
  intro,
  children,
}: {
  stages: JourneyStage[];
  images: JourneyImage[];
  /** Jahr zu Bild-ID; fehlt ein Jahr, kommt der Berg aus `ridges` */
  yearImage: Record<string, string>;
  ridges: Record<string, React.ReactNode>;
  intro: React.ReactNode;
  children?: React.ReactNode;
}) {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const [peek, setPeek] = useState<string | null>(null);

  // Aktiv ist das letzte Kapitel, dessen Oberkante über der Leselinie liegt. Der Bereich reicht
  // weit nach oben, damit das Jahr auch nach einem Sprung ans Seitenende stimmt.
  // Auf dem Handy liegt die Linie unter der Bühne.
  useEffect(() => {
    const els = Array.from(list.current?.children ?? []);
    let io: IntersectionObserver | undefined;
    const mq = matchMedia("(min-width: 1024px)");
    const watch = () => {
      io?.disconnect();
      const above = new Set<number>();
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            const n = els.indexOf(e.target);
            if (e.isIntersecting) above.add(n);
            else above.delete(n);
          }
          setActive(Math.max(0, ...above));
          setPeek(null);
        },
        { rootMargin: mq.matches ? "99999px 0px -54% 0px" : "99999px 0px -37% 0px" },
      );
      els.forEach((el) => io!.observe(el));
    };
    watch();
    mq.addEventListener("change", watch);
    return () => {
      io?.disconnect();
      mq.removeEventListener("change", watch);
    };
  }, []);

  const year = stages[active].year;
  const shown = peek ?? yearImage[year] ?? null;

  return (
    <div className="lg:grid lg:grid-cols-2">
      <div className="jr-stage lg:self-start">
        <div aria-hidden className="absolute inset-0 -z-10">
          {Object.entries(ridges).map(([y, node]) => (
            <div key={y} data-on={(!shown && y === year) || undefined} className="jr-img absolute inset-0 flex items-center text-ink/70">{node}</div>
          ))}
          {images.map((im, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={im.id}
              src={im.src}
              alt=""
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : undefined}
              decoding="async"
              data-on={im.id === shown || undefined}
              style={{ objectPosition: im.position }}
              className="jr-img absolute inset-0 h-full w-full object-cover"
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-[#080809]/95 via-[#080809]/45 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-bg/80 to-transparent" />
        </div>

        {/* Unten links bleibt frei, dort erscheint der Gruss der Seite */}
        <div className="flex h-full flex-col px-[var(--margin)] pb-6 pt-16 lg:pb-28 lg:pt-20">
          <nav aria-label="Jahre" className="flex gap-1 lg:gap-1.5">
            {stages.map((s, i) => (
              <a
                key={s.year}
                href={`#y${s.year}`}
                aria-label={s.year}
                aria-current={i === active ? "step" : undefined}
                data-done={i <= active || undefined}
                className="jr-tick"
              />
            ))}
          </nav>
          <div aria-hidden className="small mt-auto mb-3 grid text-ink/80 lg:mb-6">
            {images.map((im) => (
              <span key={im.id} data-on={im.id === shown || undefined} className="jr-cap">{im.caption}</span>
            ))}
            <span className="invisible col-start-1 row-start-1">.</span>
          </div>
          <div aria-hidden className="nums grid font-[family-name:var(--font-display)] text-[clamp(5.5rem,17.5vw,17rem)] font-bold leading-[0.8] tracking-[-0.065em] max-lg:text-[clamp(5rem,28vw,10rem)]">
            {stages.map((s, i) => (
              <span key={s.year} data-on={i === active || undefined} className="jr-year">{s.year}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-[var(--margin)] lg:pl-[clamp(2.5rem,5vw,6rem)]">
        {intro}
        <ol ref={list}>
          {stages.map((s, i) => (
            <li key={s.year} id={`y${s.year}`} data-on={i === active || undefined} className="jr-chapter border-t border-line py-10 lg:py-14">
              <p className="nums font-medium text-aqua">{s.year}</p>
              <h2 className="head mt-2">{s.chapter}</h2>
              <ul className="mt-7 grid gap-7">
                {s.items.map((it) => {
                  const p = it.project ? getProject(it.project) : undefined;
                  const has = p && images.some((im) => im.id === p.slug);
                  return (
                    <li
                      key={it.name}
                      className="jr-item max-w-[34rem]"
                      onPointerEnter={(e) => { if (has && e.pointerType === "mouse") setPeek(p.slug); }}
                      onPointerLeave={() => setPeek(null)}
                      onFocus={() => { if (has) setPeek(p.slug); }}
                      onBlur={() => setPeek(null)}
                    >
                      <h3 className="text-[1.1875rem] font-semibold tracking-[-0.015em]">
                        {p ? (
                          <Link href={projectHref(p)} className="link inline-flex min-h-11 items-center decoration-ink/35 lg:min-h-0">{it.name}</Link>
                        ) : (
                          it.name
                        )}
                        {it.tag && it.tag !== "Aktiv" && it.tag !== "Kernmarke" && <span className="small ml-3 font-normal text-muted">{it.tag}</span>}
                      </h3>
                      <p className="mt-1.5 text-ink/80">{it.desc}</p>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
        {children}
      </div>
    </div>
  );
}
