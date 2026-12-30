"use client";

import Link from "next/link";
import { useState } from "react";
import { projectHref, type Project } from "@/data/projects";

// Die weiteren Projekte als Fächer: alle Bilder liegen übereinander, eines ist offen.
// Bewegt wird nur transform, darum bleibt es auch auf dem Handy flüssig.
export default function WorkFan({ items, total }: { items: Project[]; total: number }) {
  const [active, setActive] = useState(0);

  return (
    <section aria-labelledby="more-title" className="pb-[var(--section)]">
      <div className="wrap flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h2 id="more-title" className="display" data-split>More work.</h2>
        <Link href="/projekte" className="link-under inline-flex min-h-11 items-center font-medium">Alle {total} Projekte</Link>
      </div>

      <ul className="fan mt-9 md:mt-12" style={{ ["--n" as string]: items.length }}>
        {items.map((p, i) => {
          const on = i === active;
          const mark = p.markTile ?? p.mark;
          return (
            <li
              key={p.slug}
              data-on={on || undefined}
              style={{ ["--i" as string]: i, ["--after" as string]: i > active ? 1 : 0 }}
              className="fan-panel"
            >
              <Link
                href={projectHref(p)}
                aria-label={`${p.title}: ${p.shortDescription}`}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }}
                onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setActive(i); }}
                // Auf dem Handy öffnet das erste Tippen, das zweite führt zum Projekt
                onClick={(e) => { if (!on) { e.preventDefault(); setActive(i); } }}
                className="fan-link"
              >
                <span aria-hidden className="fan-img">
                  {p.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.coverImage} alt="" loading="lazy" decoding="async" style={{ objectPosition: p.coverPosition }} className="h-full w-full object-cover" />
                  )}
                </span>
                <span aria-hidden className="absolute inset-0 bg-[#1e1e1f]/35 mix-blend-multiply" />
                <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg/90 via-bg/20 to-transparent" />
                <span aria-hidden className="fan-veil absolute inset-0 bg-bg" />

                <span aria-hidden className="fan-name">{p.title}</span>
                <span aria-hidden className="fan-body">
                  {mark ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mark} alt="" loading="lazy" className="mb-4 h-auto max-h-24 w-auto max-w-[13rem] bg-transparent object-contain object-left-bottom md:max-h-32 md:max-w-[17rem]" />
                  ) : (
                    <span className="head mb-3 block">{p.title}</span>
                  )}
                  <span className="block max-w-[38ch] text-ink/90 md:text-[1.1875rem] md:leading-snug">{p.shortDescription}</span>
                  <span className="small mt-3 block text-ink/70">{p.status === "Aktiv" ? `Seit ${p.year}` : `${p.status}, ${p.year}`}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
