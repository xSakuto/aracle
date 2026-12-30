"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type StageArea = {
  id: string;
  tab: string;
  title: string;
  text: string;
  figure?: string;
  image: string;
  position?: string;
  /** Was auf dem Bild zu sehen ist, steht klein unten rechts */
  caption: string;
  items: { title: string; href: string }[];
};

// Was hinter Aracle steckt: eine Bühne, ein Bild pro Bereich, unten die Auswahl.
// Läuft von selbst weiter, bis man selber wählt oder anhält.
export default function Stage({ areas }: { areas: StageArea[] }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [live, setLive] = useState(false);
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // Nur weiterlaufen, solange die Bühne wirklich im Bild ist
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.55 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pick = (i: number, focus = false) => {
    const n = (i + areas.length) % areas.length;
    setAuto(false);
    setActive(n);
    if (focus) tabs.current[n]?.focus();
  };

  return (
    <section
      ref={root}
      aria-labelledby="was-title"
      data-auto={auto || undefined}
      data-live={live || undefined}
      className="stage relative isolate flex flex-col overflow-clip"
    >
      <div aria-hidden className="stage-open absolute inset-0 -z-10 bg-surface">
        {areas.map((a, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={a.id}
            src={a.image}
            alt=""
            loading="lazy"
            decoding="async"
            data-on={i === active || undefined}
            style={{ objectPosition: a.position }}
            className="stage-img absolute inset-0 h-full w-full object-cover"
          />
        ))}
        <div className="absolute inset-0 bg-[#1b1b1c]/20 mix-blend-multiply" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_0%_85%,color-mix(in_srgb,var(--color-bg)_72%,transparent),transparent_68%)]" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-bg via-bg/55 to-transparent" />
      </div>
      {/* Weicher Einstieg: steht ausserhalb der Bewegung, damit oben nie eine Kante erscheint */}
      <div aria-hidden className="stage-fade absolute inset-x-0 top-0 -z-10" />

      <div className="wrap pt-24 md:pt-28">
        <h2 id="was-title" className="lead font-[family-name:var(--font-sans)] font-medium">Was hinter Aracle steckt</h2>
        <p className="mt-2 max-w-[40ch] text-ink/75">
          Eigene Projekte in vier Bereichen. Was wir dabei lernen, setzen wir auch für andere um.
        </p>
      </div>

      <div className="wrap mt-auto grid pt-10">
        {areas.map((a, i) => (
          <div
            key={a.id}
            id={`bereich-${a.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${a.id}`}
            inert={i !== active}
            data-on={i === active || undefined}
            className="stage-panel self-end"
          >
            <h3 className="stage-line display max-w-[13ch]">{a.title}</h3>
            <p className="stage-line lead mt-5 max-w-[34ch] text-ink/90" style={{ ["--i" as string]: 1 }}>{a.text}</p>
            <ul className="stage-line mt-4 flex flex-wrap gap-x-6" style={{ ["--i" as string]: 2 }}>
              {a.items.map((p) => (
                <li key={p.href}>
                  <Link href={p.href} className="link inline-flex min-h-11 items-center font-medium underline decoration-ink/35">{p.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="wrap pb-7 pt-8 md:pb-9">
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="small text-ink/60">Im Bild: {areas[active].caption}</p>
          <button
            type="button"
            onClick={() => setAuto((v) => !v)}
            className="small inline-flex min-h-11 items-center gap-2 text-ink/70 transition-colors hover:text-ink active:opacity-70 motion-reduce:hidden"
          >
            <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3" fill="currentColor">
              {auto ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2.5 1 11 6l-8.5 5z" />}
            </svg>
            {auto ? "Anhalten" : "Abspielen"}
          </button>
        </div>
        <div role="tablist" aria-label="Bereiche von Aracle" className="grid grid-cols-2 gap-x-3 gap-y-3 md:grid-cols-4 md:gap-x-5">
          {areas.map((a, i) => (
            <button
              key={a.id}
              ref={(el) => { tabs.current[i] = el; }}
              id={`tab-${a.id}`}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-controls={`bereich-${a.id}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={(e) => {
                if (e.key === "ArrowRight") { e.preventDefault(); pick(i + 1, true); }
                if (e.key === "ArrowLeft") { e.preventDefault(); pick(i - 1, true); }
              }}
              className="stage-tab relative min-h-14 pt-3 text-left"
            >
              <span className="stage-bar">
                <span className="stage-fill" onAnimationEnd={() => setActive((n) => (n + 1) % areas.length)} />
              </span>
              <span className="block font-medium">{a.tab}</span>
              {a.figure && <span className="small nums mt-0.5 block opacity-75">{a.figure}</span>}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
