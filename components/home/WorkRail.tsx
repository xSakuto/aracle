"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { projectHref, type Project } from "@/data/projects";

// Die Hauptprojekte als breites Band zum Durchwischen. Man bleibt auf einer Bildschirmhöhe
// und kommt über die Namen direkt zu jedem Projekt.
export default function WorkRail({ items }: { items: Project[] }) {
  const rail = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const start = el.scrollLeft <= 4;
    const end = el.scrollLeft >= el.scrollWidth - el.clientWidth - 4;
    const cards = Array.from(el.children) as HTMLElement[];
    const pad = parseFloat(getComputedStyle(el).paddingLeft);
    const near = cards.reduce(
      (best, c, i) => {
        const d = Math.abs(c.offsetLeft - pad - el.scrollLeft);
        return d < best.d ? { i, d } : best;
      },
      { i: 0, d: Infinity },
    ).i;
    setActive(end && !start ? cards.length - 1 : near);
    setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    el.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [measure]);

  const go = (i: number) => {
    const el = rail.current;
    const card = el?.children[Math.max(0, Math.min(items.length - 1, i))] as HTMLElement | undefined;
    if (!el || !card) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: card.offsetLeft - parseFloat(getComputedStyle(el).paddingLeft), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <section aria-labelledby="work-title" className="py-[var(--section)]">
      <div className="wrap flex items-end justify-between gap-6">
        <h2 id="work-title" className="display" data-split>Selected work.</h2>
        <div className="hidden shrink-0 gap-2 pb-2 md:flex">
          <button type="button" className="round-btn" aria-label="Vorheriges Projekt" disabled={edge.start} onClick={() => go(active - 1)}>
            <Arrow flip />
          </button>
          <button type="button" className="round-btn" aria-label="Nächstes Projekt" disabled={edge.end} onClick={() => go(active + 1)}>
            <Arrow />
          </button>
        </div>
      </div>

      <div className="wrap mt-7 overflow-x-auto [scrollbar-width:none] md:mt-9">
        <ul className="flex w-max gap-7">
          {items.map((p, i) => (
            <li key={p.slug}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => go(i)}
                className={`seg-host relative min-h-11 font-medium transition-colors active:opacity-70 ${i === active ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {p.title}
                <span aria-hidden className="seg" />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <ul ref={rail} className="rail relative mt-5" aria-label="Hauptprojekte">
        {items.map((p, i) => {
          const site = p.links.find((l) => /^https?:/.test(l.url));
          const mark = p.markTile ?? p.mark;
          return (
            <li
              key={p.slug}
              data-on={i === active || undefined}
              className="rail-card relative h-[64svh] max-h-[46rem] min-h-[28rem] w-[86vw] shrink-0 overflow-clip rounded-[var(--radius)] bg-surface md:w-[76vw]"
            >
              {p.coverImage && (
                <div aria-hidden className="rail-zoom absolute inset-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.coverImage}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: p.coverPosition }}
                    className="rail-drift absolute inset-y-0 -left-[6%] h-full w-[112%] max-w-none object-cover"
                  />
                </div>
              )}
              <div aria-hidden className="absolute inset-0 bg-[#1e1e1f]/40 mix-blend-multiply" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg/95 via-bg/35 to-transparent" />
              <div aria-hidden className="rail-veil absolute inset-0 bg-bg" />

              <div className="absolute inset-x-0 bottom-0 p-6 md:p-10">
                {mark && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mark} alt="" aria-hidden loading="lazy" className="mb-5 h-auto max-h-28 w-auto max-w-[14rem] bg-transparent object-contain object-left-bottom md:max-h-40 md:max-w-[20rem]" />
                )}
                <h3 className={mark ? "sr-only" : "head"}>{p.title}</h3>
                <p className="lead mt-3 max-w-[38ch] text-ink/85">{p.shortDescription}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link href={projectHref(p)} className="btn after:absolute after:inset-0 after:content-['']" aria-label={`${p.title} ansehen`}>Ansehen</Link>
                  {site && (
                    <a href={site.url} target="_blank" rel="noreferrer" className="btn-quiet relative z-10">{site.label}</a>
                  )}
                  {p.status !== "Aktiv" && <span className="small text-ink/75">{p.status}</span>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.75" className={`h-5 w-5 ${flip ? "rotate-180" : ""}`}>
      <path d="M4 10h12M11 5l5 5-5 5" />
    </svg>
  );
}
