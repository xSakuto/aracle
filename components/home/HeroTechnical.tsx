import Link from "next/link";
import Panorama, { type PanoLabel } from "@/components/alpine/Panorama";
import Need from "@/components/home/Need";
import { SCHILT } from "@/data/panorama/schilt";

// Startbild: Der Klöntalersee bleibt stehen, während die Glarner Kette beim Scrollen
// darüber hochzieht und ihn verschluckt. Der Grund der Berge ist schon der nächste
// Abschnitt, darum gibt es keine Kante dazwischen.

const LABELS: PanoLabel[] = [
  { peak: "Kärpf", row: 1 },
  { peak: "Tödi", row: 0 },
  { peak: "Vrenelisgärtli", title: "Glärnisch", row: 0 },
  { peak: "Ruchen", row: 1, side: "right", minor: true },
  { peak: "Wiggis", row: 1 },
];

export default function HeroTechnical() {
  return (
    <div className="hero-scene relative">
      <section aria-labelledby="hero-title" className="hero-pin sticky top-0 flex flex-col overflow-clip">
        <div aria-hidden className="hero-lake pointer-events-none absolute inset-0">
          <picture>
            <source type="image/webp" srcSet="/images/hero/kloentalersee-1280.webp 1280w, /images/hero/kloentalersee-2560.webp 2560w" sizes="100vw" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero/kloentalersee-1280.jpg"
              srcSet="/images/hero/kloentalersee-1280.jpg 1280w, /images/hero/kloentalersee-2560.jpg 2560w"
              sizes="100vw"
              alt=""
              width={2560}
              height={1440}
              fetchPriority="high"
              className="h-full w-full object-cover object-[55%_45%] opacity-80"
            />
          </picture>
          <div className="absolute inset-0 bg-bg/25 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-r from-bg/70 via-bg/15 to-transparent" />
          <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-bg/80 to-transparent" />
        </div>

        <div className="wrap hero-sink relative pt-[5.5rem] md:pt-[clamp(7rem,17svh,11rem)]">
          <h1 id="hero-title" className="hero-title" data-split="load">
            Create. Connect. Inspire.
          </h1>
        </div>
      </section>

      {/* Nur die Linie trennt: oben das Foto, darunter flach der Grund der Seite, ohne Verlauf oder Schein */}
      <div className="hero-range relative z-10">
        <Panorama
          data={SCHILT}
          mobileView={{ x0: 990, x1: 1640 }}
          labels={LABELS}
          yMax={470}
          layers="sky"
          fade={false}
          guide={false}
          horizonLine={false}
          closure
          closureFill="var(--color-bg)"
          reveal="wipe"
        />

        {/* Das Angebot steht im Berg: dunkler Grund ohne Kasten, und es zieht mit der Kette hoch */}
        <div className="hero-offer relative">
          <div className="wrap flex h-full flex-col justify-center gap-5 md:flex-row md:items-center md:justify-between md:gap-10" data-rise style={{ ["--i" as string]: 3 }}>
            <p>
              <span className="block font-[family-name:var(--font-display)] text-[clamp(1.5rem,1.1rem+1.2vw,2.25rem)] font-bold leading-[1.1] tracking-[-0.035em]">
                Erzähl uns, was du vorhast.
              </span>
              <span className="mt-2 block text-[1.0625rem] text-ink/80">
                Website, Branding, Video oder Server. Freiberuflich, persönlich, aus Glarus.
              </span>
            </p>
            <div className="flex shrink-0 items-center gap-6">
              <Link href="/kontakt" className="btn">Projekt anfragen</Link>
              <Link href="/projekte" className="link-under inline-flex min-h-11 items-center !text-ink">Projekte ansehen</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 bg-bg">
        <Need />
      </div>
    </div>
  );
}
