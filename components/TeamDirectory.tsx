"use client";

import Link from "next/link";
import DuoPortrait from "@/components/DuoPortrait";
import TouchLight from "@/components/TouchLight";
import ContactLinks from "@/components/ContactLinks";
import type { TeamMember } from "@/lib/team";

// Das Team: wer leitet, steht gross im Bild, alle anderen darunter in Dreierreihen.
// Der letzte Platz ist frei und führt zur Bewerbung.
export default function TeamDirectory({ members }: { members: TeamMember[] }) {
  // Nicht gelistete Personen (z. B. ein Discord-Mod) stehen nur auf ihren Projektseiten.
  const shown = members.filter((m) => m.listed);
  const [first, ...rest] = shown;

  return (
    <>
      {first && (
        <article id={first.slug} className="duo-host mt-10 grid scroll-mt-24 gap-x-12 gap-y-7 md:mt-14 md:grid-cols-12 md:items-end">
          <Link href={`/team/${first.slug}`} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-[var(--radius)] active:opacity-85 md:col-span-6 lg:col-span-7">
            <DuoPortrait name={first.name} photo={first.photo} accent={first.accent} sizes="(min-width: 768px) 55vw, 100vw" className="[&_img]:lg:aspect-[1/1]" />
          </Link>
          <div className="md:col-span-6 lg:col-span-5 lg:pb-4">
            {first.quote && (
              <blockquote className="max-w-[22ch] font-[family-name:var(--font-display)] text-[clamp(1.5rem,1.1rem+1.5vw,2.375rem)] font-bold leading-[1.12] tracking-[-0.03em] text-ink/90">
                «{first.quote}»
              </blockquote>
            )}
            <h2 className={`display ${first.quote ? "mt-10 lg:mt-16" : ""}`}>
              <Link href={`/team/${first.slug}`} className="transition-colors hover:text-aqua focus-visible:text-aqua active:opacity-70">{first.name}</Link>
            </h2>
            <p className="lead mt-3 text-muted">{first.title || first.role}</p>
            <Since m={first} />
            <p className="mt-5 max-w-[44ch] text-ink/85">{first.bio}</p>
            <Contact m={first} />
          </div>
        </article>
      )}

      <ul className="mt-16 grid gap-x-6 gap-y-14 sm:grid-cols-2 md:mt-24 lg:grid-cols-3 lg:gap-x-8">
        {rest.map((m) => (
          <li key={m.id} id={m.slug} className="duo-host flex scroll-mt-24 flex-col">
            <Link href={`/team/${m.slug}`} tabIndex={-1} aria-hidden className="block overflow-hidden rounded-[var(--radius)] active:opacity-85">
              <DuoPortrait name={m.name} photo={m.photo} accent={m.accent} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 48vw, 100vw" />
            </Link>
            <h2 className="mt-5 text-[clamp(1.625rem,1.2rem+1.1vw,2.25rem)] leading-none tracking-[-0.03em]">
              <Link href={`/team/${m.slug}`} className="transition-colors hover:text-aqua focus-visible:text-aqua active:opacity-70">{m.name}</Link>
            </h2>
            <p className="mt-2 text-muted">{m.title || m.role}</p>
            <Since m={m} />
            <p className="mt-4 max-w-[44ch] text-ink/85">{m.bio}</p>
            {m.quote && <p className="mt-4 max-w-[36ch] text-ink/90">«{m.quote}»</p>}
            <Contact m={m} className="mt-auto" />
          </li>
        ))}
        <li>
          <Link href="/apply" className="group block active:opacity-80">
            <span className="grid aspect-[4/5] place-items-center rounded-[var(--radius)] border border-dashed border-ink/30 transition-[border-color,background-color] duration-200 group-hover:border-aqua group-hover:bg-aqua/5">
              <span aria-hidden className="font-[family-name:var(--font-display)] text-[clamp(3rem,6vw,5.5rem)] font-bold tracking-[-0.045em] text-aqua">Du?</span>
            </span>
            <span className="mt-5 block font-[family-name:var(--font-display)] text-[clamp(1.625rem,1.2rem+1.1vw,2.25rem)] font-bold leading-none tracking-[-0.03em] transition-colors group-hover:text-aqua">Dein Platz</span>
            <span className="mt-2 block text-muted">Noch frei</span>
            <span className="mt-4 block max-w-[44ch] text-ink/85">
              Du programmierst, gestaltest oder moderierst gern? Wir freuen uns, von dir zu hören.
            </span>
            <span className="link-under mt-5 inline-flex min-h-11 items-center font-medium">Jetzt bewerben</span>
          </Link>
        </li>
      </ul>
      <TouchLight />
    </>
  );
}

const Since = ({ m }: { m: TeamMember }) => (m.memberSince ? <p className="nums small mt-1 text-muted">Dabei seit {m.memberSince.slice(0, 4)}</p> : null);

function Contact({ m, className = "" }: { m: TeamMember; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-5 ${className}`}>
      <Link href={`/team/${m.slug}`} aria-label={`Profil von ${m.name}`} className="link-under inline-flex min-h-11 items-center font-medium">Profil ansehen</Link>
      <ContactLinks name={m.name} socials={m.socials} email={m.contactEmail} />
    </div>
  );
}
