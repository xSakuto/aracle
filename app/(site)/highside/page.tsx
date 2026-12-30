import World, { Scene, Shade } from "@/components/worlds/World";
import Rift from "@/components/worlds/Rift";
import { poppins } from "@/lib/fonts";
import Link from "next/link";

export const metadata = {
  alternates: { canonical: "/highside" }, openGraph: { images: [{ url: "/og/highside.jpg", width: 1200, height: 630 }] },
  title: "Highside · Swiss biker streetwear",
  description: "Highside ist Schweizer Streetwear aus der Motorrad-Szene. Eine Marke von Aracle. Ride or regret.",
};

// Erste Designs aus der Basic-Linie (Mockups, noch keine Produktfotos) und die Szene dazu
const pane = [
  { cls: "pane-a", src: "/images/highside/basic-tee-back.webp", alt: "Schwarzes Highside Basic-Shirt von hinten mit grossem Schriftzug", label: "Basic Tee, Rücken" },
  { cls: "pane-b", src: "/images/swizzly/helmet.webp", alt: "Fahrer mit schwarzem Motocross-Helm, im Profil", label: "Die Szene" },
  { cls: "pane-c", src: "/images/highside/basic-tee-front.webp", alt: "Schwarzes Highside Basic-Shirt von vorne mit kleinem Logo auf der Brust", label: "Basic Tee, Brust" },
];

// Highside auf aracle.ch: Zuerst der Klöntalersee, dann reisst er auf und die Rennstrecke
// kommt durch. Beim Scrollen schieben sich die Platten ganz aus dem Bild.
export default function HighsidePage() {
  return (
    <div className={`theme-highside hs bg-[#060708] ${poppins.variable}`}>
      <World name="highside">
        <Scene>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/Brand_assets/images/heros/highside.jpg" alt="" width={1600} height={1067} fetchPriority="high" className="h-full w-full object-cover object-[52%_50%] contrast-[1.08] saturate-[0.75]" />
          <div className="absolute inset-0 bg-[#052326]/45 mix-blend-multiply" />
          <Rift />
          <Shade color="#060708" />
        </Scene>

        <div className="wrap mt-auto pb-10 pt-28 md:pb-14">
          <h1 data-rise>
            <span className="sr-only">Highside</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/highside/highside-logo-white.png" alt="" aria-hidden width={745} height={271} fetchPriority="high" className="h-auto w-[min(86vw,46rem)] drop-shadow-[0_8px_40px_rgb(0_0_0/0.7)]" />
          </h1>
          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between" data-rise style={{ ["--i" as string]: 2 }}>
            <p className="hs-sans max-w-[30ch] text-[clamp(1.125rem,1rem+0.6vw,1.5rem)] font-medium leading-snug">
              Schweizer Streetwear aus der Motorrad-Szene. Zwischen Rennstrecke und Strasse.
            </p>
            <a href="https://highside.ch" target="_blank" rel="noopener noreferrer" className="btn self-start rounded-[2px] font-semibold md:self-auto">
              Zur Website, highside.ch <span aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </World>

      <section aria-labelledby="hs-id" className="wrap py-[var(--section)]">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <h2 id="hs-id" className="hs-sans text-[clamp(3.25rem,0.6rem+9vw,10.5rem)] font-extrabold uppercase leading-[0.84] tracking-[-0.045em] md:col-span-8">
            Ride or regret.
          </h2>
          <p className="hs-sans text-[1.0625rem] leading-relaxed text-white/80 md:col-span-4">
            «Highside» ist ein Sturz in der Kurve, und genau dort fängt die Marke an: bei Leuten,
            die fahren, fallen und wieder aufsteigen. Kleidung für die Strecke und für danach.
            Der erste Drop ist in Arbeit.
          </p>
        </div>
      </section>

      <section aria-labelledby="hs-drop" className="pb-[var(--section)]">
        <h2 id="hs-drop" className="sr-only">Erste Designs</h2>
        <ul className="pane px-[var(--margin)] md:px-0">
          {pane.map((d) => (
            <li key={d.src} className={d.cls}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.src} alt={d.alt} loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
        <p className="wrap hs-sans small mt-5 text-white/60">Erste Designs als Mockup, richtige Fotos folgen mit dem ersten Drop.</p>
      </section>

      <section aria-label="Weiter" className="border-t border-white/15">
        <div className="wrap hs-sans flex flex-col gap-8 py-16 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[36ch] text-white/80">
            Bis zum ersten Drop läuft die Marke über Content, also Fahrten auf der Strecke und auf der Strasse bei Swizzly.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href="https://highside.ch" target="_blank" rel="noopener noreferrer" className="btn rounded-[2px] font-semibold">
              highside.ch
            </a>
            <Link href="/swizzly" className="btn-quiet rounded-[2px] font-semibold">
              Swizzly
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
