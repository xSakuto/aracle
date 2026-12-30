import "@/components/journey/journey.css";
import Link from "next/link";
import Ridge from "@/components/alpine/Ridge";
import Journey, { type JourneyImage } from "@/components/journey/Journey";
import { GLAERNISCH } from "@/data/panorama/glaernisch";
import { TOEDI } from "@/data/panorama/toedi";
import { WIGGIS } from "@/data/panorama/wiggis";
import { journey } from "@/data/journey";
import { projects } from "@/data/projects";

export const metadata = {
  alternates: { canonical: "/history" },
  title: "The Aracle Journey",
  description: "Zehn Jahre Aracle in Bildern: Kanäle, Communitys, Server, Marken und Spiele seit 2017, Jahr für Jahr.",
};

// Welches Bild zu welchem Jahr gehört. Aus der Zeit von RexArmy und RA Coding
// gibt es keine Bilder, dort steht ein Glarner Gipfel.
const YEAR_IMAGE: Record<string, string> = {
  "2017": "sakuto", "2021": "rexusmods", "2022": "aracle-cloud-hosting", "2023": "aracle",
  "2024": "highside", "2025": "beer-game", "2026": "milvia",
};
const RIDGES = {
  "2018": <Ridge data={WIGGIS} depths={[2, 1]} drawn className="w-full" />,
  "2019": <Ridge data={GLAERNISCH} depths={[2, 1]} drawn className="w-full" />,
  "2020": <Ridge data={TOEDI} depths={[2, 1]} drawn className="w-full" />,
};

const linked = new Set(journey.flatMap((s) => s.items.map((it) => it.project)));
const images: JourneyImage[] = [
  ...projects
    .filter((p) => p.coverImage && linked.has(p.slug))
    .map((p) => ({ id: p.slug, src: p.coverImage!, position: p.coverPosition, caption: p.title }))
    // Das Bild des ersten Jahres zuerst laden
    .sort((a, b) => Number(b.id === YEAR_IMAGE[journey[0].year]) - Number(a.id === YEAR_IMAGE[journey[0].year])),
  { id: "aracle", src: "/images/hero/kloentalersee-1280.webp", position: "55% 45%", caption: "Klöntalersee, das Titelbild von aracle.ch" },
];

export default function HistoryPage() {
  return (
    <Journey
      stages={journey}
      images={images}
      yearImage={YEAR_IMAGE}
      ridges={RIDGES}
      intro={
        <header key="intro" className="pb-14 pt-10 lg:flex lg:min-h-[74svh] lg:flex-col lg:justify-end lg:pb-16 lg:pt-28">
          <h1 className="display" data-split="load">The Aracle Journey.</h1>
          <p className="lead mt-6 max-w-[34ch] text-ink/85" data-rise style={{ ["--i" as string]: 2 }}>
            Zehn Jahre, viele Ideen. Einiges läuft bis heute, anderes haben wir wieder beendet. Gelernt haben wir bei allem etwas.
          </p>
        </header>
      }
    >
      <div className="border-t border-line py-16 lg:pb-[var(--section)]">
        <h2 className="display" data-split>What&rsquo;s next?</h2>
        <p className="lead mt-5 max-w-[34ch] text-ink/80">Vielleicht etwas mit dir. Erzähl uns, woran du gerade tüftelst.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/kontakt" className="btn">Projekt anfragen</Link>
          <Link href="/projekte" className="btn-quiet">Alle Projekte</Link>
        </div>
      </div>
    </Journey>
  );
}
