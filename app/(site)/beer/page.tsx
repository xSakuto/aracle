import { COMPANY } from "@/data/company";
import { getProject } from "@/data/projects";
import ProjectCredits from "@/components/project/ProjectCredits";
import Changelog from "@/components/project/Changelog";
import { getProjectUpdates } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";
import World, { Scene, Shade } from "@/components/worlds/World";
import { Pour } from "@/components/worlds/effects";
import Tap from "@/components/beer/Tap";
import "@/components/beer/beer.css";

export const revalidate = 60;

const STEAM = "https://store.steampowered.com/app/3438570/BEER/";

const TITLE = "BEER: The Rusty Mug · Eine kleine Online-Taverne für bis zu vier";
const DESCRIPTION =
  "BEER: The Rusty Mug ist eine kostenlose Online-Taverne für bis zu vier Freunde. Bier zapfen, Roulette, Blackjack, Meiern und Darts spielen und nicht verdursten. Entwickelt von Aracle, bald auf Steam.";

export const metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "BEER", "The Rusty Mug", "Beer Game", "Free to Play Steam", "Online-Taverne",
    "Multiplayer Trinkspiel", "Aracle", "Joel Nef",
  ],
  alternates: { canonical: "/beer" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/beer",
    siteName: "BEER: The Rusty Mug",
    images: [{ url: "/images/beer/rusty-mug.webp", width: 1600, height: 1067, alt: "The Rusty Mug, eine kleine Online-Taverne" }],
  },
};

const tables = [
  { title: "Roulette", host: "mit Bierhard", r: "-7deg" },
  { title: "Blackjack", host: "mit Hopfried", r: "4deg" },
  { title: "Meiern", host: "Würfel, Bluff und Schielen", r: "-3deg" },
  { title: "Darts", host: "501 mit Double-Out", r: "8deg" },
];

const house: { title: string; text: string }[] = [
  { title: "Die Biersitzung", text: "Sobald zwei in der Taverne sind, läuft die Sitzung. Wer 20 Minuten nichts trinkt, verdurstet, und dann ist für alle Schluss. Die längsten Abende hängen auf der Ehrentafel." },
  { title: "Dein Look", text: "Vor dem Spiegel wählst du Gefäss, Haare, Augen, Schnauzer, Hut und Namensschild. Den Rest kaufst du mit Taler oder findest ihn. Manche Sammelkrüge sind richtig selten." },
  { title: "Leise und laut", text: "Proximity-Voice: Je weiter weg jemand steht, desto leiser ist er. Einladen geht direkt über Steam, zu viert ist die Taverne voll." },
  { title: "Kleine Dinge", text: "Ein Plattenspieler mit Musik, ein Bonsai, den alle zusammen giessen, und eine Uhr mit der echten Zeit. Auf Deutsch und Englisch." },
];

const faq: { q: string; a: string }[] = [
  {
    q: "Was ist The Rusty Mug?",
    a: "Eine kleine Online-Taverne für dich und bis zu drei Freunde. Ihr seid keine Menschen, sondern Fässer und Bierkrüge mit Wackelaugen. Bier zapfen, Tischspiele spielen und versuchen, nicht zu verdursten.",
  },
  {
    q: "Ist es kostenlos?",
    a: "Ja. BEER: The Rusty Mug ist Free to Play, entwickelt und veröffentlicht von Aracle, und kommt auf Steam.",
  },
  {
    q: "Ist es fertig?",
    a: "Nein, es ist in der Alpha und wird von einer Person gemacht. Es kann Bugs geben, und Dinge ändern sich von Monat zu Monat.",
  },
];

// BEER: The Rusty Mug, eigene Landing Page: Kupfer und Taverne, auf Deutsch.
export default async function BeerPage() {
  const p = getProject("beer-game");
  const updates = await getProjectUpdates("beer-game");
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/beer`,
        url: `${SITE_URL}/beer`,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "de",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/beer#game` },
        publisher: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "VideoGame",
        "@id": `${SITE_URL}/beer#game`,
        name: "BEER: The Rusty Mug",
        description: DESCRIPTION,
        url: `${SITE_URL}/beer`,
        image: `${SITE_URL}/images/beer/rusty-mug.webp`,
        genre: "Party",
        playMode: "MultiPlayer",
        applicationCategory: "GameApplication",
        operatingSystem: "Windows",
        creator: { "@id": `${SITE_URL}/#org` },
        sameAs: [STEAM],
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <div className="theme-beer beer-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Das Bier steigt über den Klöntalersee, darunter kommt die Taverne zum Vorschein */}
      <World name="beer">
        <Scene>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/beer/rusty-mug.webp" alt="" width={1920} height={720} fetchPriority="high" className="h-full w-full object-cover object-[62%_50%]" />
          <Pour />
          <Shade />
        </Scene>

        <div className="wrap mt-auto pb-10 pt-28 md:pb-14">
          <h1 data-rise>
            <span className="sr-only">BEER: The Rusty Mug</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/beer/beer-logo.png" alt="" aria-hidden width={960} height={540} fetchPriority="high" className="h-auto w-[min(78vw,34rem)] drop-shadow-[0_10px_30px_rgb(30_12_0/0.6)]" />
          </h1>
          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-end md:justify-between" data-rise style={{ ["--i" as string]: 2 }}>
            <p className="lead max-w-[38ch]">
              Eine kleine Online-Taverne für dich und bis zu drei Freunde. Gratis, bald auf Steam.
            </p>
            <a href={STEAM} target="_blank" rel="noopener noreferrer" className="btn self-start md:self-auto">
              Auf Steam merken <span aria-hidden>↗</span>
            </a>
          </div>
        </div>
      </World>

      <div className="beer-room">
        <section aria-labelledby="zapfen-title" className="wrap grid items-center gap-12 py-[var(--section)] md:grid-cols-12">
          <div className="md:col-span-6">
            <h2 id="zapfen-title" className="mega" data-split>Pour one.</h2>
            <p className="lead mt-6 max-w-[34ch]">
              Ihr seid keine Menschen, sondern Fässer und Bierkrüge mit Wackelaugen und einem Zapfhahn als Nase.
            </p>
            <p className="mt-5 max-w-[46ch] text-ink/80">
              Jedes Bier hebt den Pegel. Der Raum schwankt, die Hand zittert, und irgendwann liegst du
              am Boden. Der Milchhahn in der Ecke macht dich wieder nüchtern. Du kannst auch den ganzen
              Abend nur Milch trinken, das zählt genauso.
            </p>
          </div>
          <div className="md:col-span-5 md:col-start-8"><Tap /></div>
        </section>
      </div>

      <section aria-labelledby="tables-title" className="wrap py-[var(--section)]">
        <div className="grid gap-6 md:grid-cols-12 md:items-end">
          <h2 id="tables-title" className="mega md:col-span-7" data-split>Take a seat.</h2>
          <p className="text-ink/80 md:col-span-5">
            Beim Meiern kannst du unter den Becher schielen, aber die anderen sehen dich dabei. Beim Darts
            schwankt nach drei Bier der Arm. Gespielt wird um Taler, die gibt es nur im Spiel und sie lassen
            sich nicht kaufen.
          </p>
        </div>
        <ul className="mats mt-12">
          {tables.map((t) => (
            <li key={t.title} className="mat" style={{ ["--r" as string]: t.r }}>
              <h3>{t.title}</h3>
              <p>{t.host}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Was es sonst noch gibt" className="wrap pb-[var(--section)]">
        <ul className="grid gap-x-12 gap-y-10 border-t border-line pt-10 sm:grid-cols-2">
          {house.map((h) => (
            <li key={h.title}>
              <h3 className="font-[family-name:var(--font-display)] text-[clamp(1.5rem,1.1rem+1.2vw,2.25rem)] font-bold leading-[1.05] tracking-[-0.035em]">{h.title}</h3>
              <p className="mt-3 max-w-[48ch] text-ink/80">{h.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Stand des Spiels" className="bg-[#e0943a] text-[#1c0f03]">
        <div className="wrap py-[clamp(4rem,8vw,7rem)]">
          <p className="max-w-[24ch] font-[family-name:var(--font-display)] text-[clamp(2rem,1rem+4vw,4.75rem)] font-bold leading-[1] tracking-[-0.045em]">
            Ich mache dieses Spiel alleine, und es ist noch in der Alpha.
          </p>
          <p className="mt-6 max-w-[52ch] text-[1.0625rem]">
            Es gibt Bugs, und manches sieht nächsten Monat anders aus. Wenn dir etwas auffällt oder fehlt, sag es
            mir auf <a href={COMPANY.discord} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4 transition-opacity hover:opacity-70 focus-visible:!outline-[#1c0f03] active:opacity-50">Discord</a>.
            Manches ist nur im Spiel, weil jemand danach gefragt hat.
          </p>
          <p className="mt-6 font-semibold">Joel</p>
        </div>
      </section>

      {updates.length > 0 && (
        <section id="changelog" aria-labelledby="changelog-title" className="wrap grid scroll-mt-24 gap-10 py-[var(--section)] md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 id="changelog-title" className="head">Changelog.</h2>
            <p className="small mt-3 max-w-[30ch] text-muted">Was sich in der Taverne zuletzt geändert hat.</p>
          </div>
          <div className="md:col-span-7 md:col-start-6">
            <Changelog updates={updates} />
          </div>
        </section>
      )}

      <section aria-labelledby="faq-title" className="wrap grid gap-10 border-t border-line py-[var(--section)] md:grid-cols-12">
        <div className="md:col-span-4">
          <h2 id="faq-title" className="head">Fragen.</h2>
        </div>
        <dl className="border-b border-line md:col-span-7 md:col-start-6">
          {faq.map((f) => (
            <div key={f.q} className="border-t border-line py-6">
              <dt className="font-semibold tracking-[-0.015em]">{f.q}</dt>
              <dd className="mt-2 text-ink/80">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-label="Team und Kontakt" className="border-t border-line">
        <div className="wrap flex flex-col gap-8 py-16 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="small text-muted">Gemacht von</p>
            <ProjectCredits slug="beer-game" fallback={p?.team} />
          </div>
          <a href={STEAM} target="_blank" rel="noopener noreferrer" className="btn-quiet self-start md:self-auto">
            Auf Steam ansehen <span aria-hidden>↗</span>
          </a>
        </div>
      </section>
    </div>
  );
}
