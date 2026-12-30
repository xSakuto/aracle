import { COMPANY } from "@/data/company";
import CopyValue from "@/components/brand/CopyValue";
import PixelGround from "@/components/smp/PixelGround";
import ServerLive from "@/components/smp/ServerLive";
import { FEATURES, MINIGAMES, RANKS, SMP_ADDRESS, SMP_DISCORD_INVITE, SMP_VERSION_FALLBACK, WORLDS } from "@/data/smp";
import { fetchGameServers, minecraftVersion } from "@/lib/gameservers";
import World, { Scene } from "@/components/worlds/World";
import { Blocks } from "@/components/worlds/effects";
import { silkscreen } from "@/lib/fonts";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;

const TITLE = "AracleSMP · Minecraft-Server mit Survival, Astra und Minigames";
const DESCRIPTION =
  "Das Minecraft-Netzwerk von Aracle: Survival mit Berufen, eigenem Land und Handel auf dem SMP, dazu Astra und Minigames. Einstieg über play.aracle.ch.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: ["AracleSMP", "Aracle Astra", "Minecraft Server Schweiz", "Minecraft SMP deutsch", "Minecraft Survival Server", "Minecraft Minigames Server"],
  alternates: { canonical: "/smp" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/smp",
    siteName: "AracleSMP",
    images: [{ url: "/og/smp.jpg", width: 1200, height: 630, alt: "AracleSMP, Minecraft-Netzwerk von Aracle" }],
  },
};

const faqFor = (version: string): { q: string; a: string }[] => [
  {
    q: "Was ist AracleSMP?",
    a: "Der offene Survival-Server im Minecraft-Netzwerk von Aracle, mit Berufen, Skills, eigenem Land und Handel zwischen Spielern. Er läuft auf eigener Hardware von Aracle Cloud.",
  },
  {
    q: "Wie trete ich bei?",
    a: `Mit Minecraft Java ${version} auf play.aracle.ch verbinden. Du landest in der Lobby und wählst dort SMP oder ein Minigame.`,
  },
  {
    q: "Was ist der Unterschied zwischen SMP und Astra?",
    a: "Der SMP ist offen für alle und hat ein eigenes Wirtschaftssystem. Astra ist unser privater Vanilla+-Server für Freunde.",
  },
  {
    q: "Muss ich meinen Account mit Discord verknüpfen?",
    a: "Zum Spielen nicht. Verknüpft zählt deine Zeit im Discord aber mit ins Aracle-Level, und du bekommst dort denselben Rang wie im Spiel.",
  },
  {
    q: "Brauche ich ein Modpack?",
    a: "Nein. Wir empfehlen All the Clients, unser eigenes Modpack auf Modrinth: Es macht Minecraft schneller und bleibt vanilla-kompatibel.",
  },
];

const stepsFor = (version: string): [string, string][] => [
  ["Server hinzufügen", `Minecraft Java ${version} starten und play.aracle.ch als Server eintragen.`],
  ["Welt wählen", "In der Lobby entscheidest du, ob es auf den SMP oder in ein Minigame geht."],
  ["Discord verknüpfen", "Freiwillig, mit /link in unserem Discord. Danach gelten Level und Rang an beiden Orten."],
];

// Das Minecraft-Netzwerk als eigene Landing Page im Minecraft-Stil: SMP, Astra und Minigames.
export default async function SmpPage() {
  const servers = await fetchGameServers({ next: { revalidate: 60 } });
  const version = minecraftVersion(servers) ?? SMP_VERSION_FALLBACK;
  const faq = faqFor(version);
  const steps = stepsFor(version);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/smp`,
        url: `${SITE_URL}/smp`,
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: "de",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        mainEntity: { "@id": `${SITE_URL}/smp#org` },
        publisher: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/smp#org`,
        name: "AracleSMP",
        url: `${SITE_URL}/smp`,
        logo: `${SITE_URL}/images/smp/vanilla-logo.png`,
        foundingDate: "2025",
        parentOrganization: { "@id": `${SITE_URL}/#org` },
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };

  return (
    <div className={`theme-smp ${silkscreen.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <World name="smp">
        <Scene>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/smp/smp-world.webp" alt="" width={1920} height={1080} fetchPriority="high" className="h-full w-full object-cover" />
          <Blocks />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_srgb,var(--color-bg)_88%,transparent),color-mix(in_srgb,var(--color-bg)_60%,transparent)_45%,transparent_78%)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg/75 to-transparent" />
        </Scene>
        <div className="wrap mt-auto pb-10 pt-28 md:pb-14">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/smp/server-icon.png" alt="" aria-hidden width={64} height={64} className="mb-6 h-16 w-16 bg-transparent [image-rendering:pixelated]" data-rise />
          <p className="mc-label text-aqua" data-rise>Minecraft-Netzwerk · Java {version}</p>
          <h1 className="mc-title mt-4 text-[clamp(2.125rem,11vw,8.5rem)] leading-[0.95]" data-rise style={{ ["--i" as string]: 1 }}>
            AracleSMP
          </h1>
          <p className="mt-6 text-[clamp(1.5rem,1rem+2vw,2.5rem)] font-[620] leading-[1.1] tracking-[-0.03em] text-ink" data-rise style={{ ["--i" as string]: 2 }}>
            Deine Welt. Deine Geschichte.
          </p>
          <p className="lead mt-4 max-w-[46ch] text-ink/85" data-rise style={{ ["--i" as string]: 2 }}>
            AracleSMP ist unser offener Survival-Server: Du lernst einen Beruf, sicherst dir Land und
            handelst mit anderen. Im selben Netzwerk laufen Astra und die Minigames, und dein Level
            zählt überall.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center" data-rise style={{ ["--i" as string]: 3 }}>
            <div className="mc-slot flex items-center gap-4 px-4 py-2">
              <span className="mc-label !mb-0 text-muted">Server</span>
              <CopyValue value={SMP_ADDRESS} label="Server-Adresse" />
            </div>
            {SMP_DISCORD_INVITE ? (
              <a href={SMP_DISCORD_INVITE} target="_blank" rel="noopener noreferrer" className="mc-btn">
                Discord beitreten <span aria-hidden>↗</span>
              </a>
            ) : (
              <a href="#beitreten" className="mc-btn">So kommst du rein</a>
            )}
          </div>
          <p className="mt-5" data-rise style={{ ["--i" as string]: 3 }}><ServerLive id="netzwerk" initial={servers} /></p>
        </div>
        <PixelGround className="relative block h-[clamp(48px,7vw,96px)] w-full shrink-0" />
      </World>

      <section aria-labelledby="welten-title" className="bg-[#2a1d12]/30">
        <div className="wrap py-[var(--section)]">
          <h2 id="welten-title" className="mc-title max-w-[18ch] text-[clamp(2rem,1rem+2.6vw,3.25rem)] leading-[1.05]">Ein Netzwerk, zwei Welten.</h2>
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {WORLDS.map((w, i) => (
              <li key={w.id} data-reveal style={{ ["--i" as string]: i }} className="mc-panel flex flex-col">
                <div className="relative overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={w.image} alt="" loading="lazy" width={1200} height={675} style={{ objectPosition: w.position }} className="aspect-video w-full object-cover" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#161d21] via-transparent to-transparent" />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="mc-title text-[1.75rem] text-aqua">{w.name}</h3>
                  <p className="mt-1 font-medium">{w.kind}</p>
                  <p className="mb-5 mt-3 max-w-[48ch] text-ink/80">{w.text}</p>
                  <p className="mt-auto"><ServerLive id={w.id} initial={servers} /></p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-[calc(var(--section)*0.7)] grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <h3 className="mc-title text-[clamp(1.5rem,1rem+1.4vw,2.25rem)] leading-[1.1]">Und Minigames.</h3>
              <p className="mt-4 text-ink/80">Für zwischendurch, direkt aus der Lobby. Wer gerade nicht spielt, schaut zu.</p>
              <p className="mt-4"><ServerLive id="stickfight" initial={servers} /></p>
            </div>
            <dl className="border-b border-line md:col-span-7 md:col-start-6">
              {MINIGAMES.map((m) => (
                <div key={m.name} className="grid gap-x-6 gap-y-1 border-t border-line py-4 sm:grid-cols-[9rem_1fr]">
                  <dt className="font-semibold">{m.name}</dt>
                  <dd className="text-ink/80">{m.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="smp-title" className="border-t border-line">
        <div className="wrap py-[var(--section)]">
          <h2 id="smp-title" className="mc-title max-w-[20ch] text-[clamp(2rem,1rem+2.6vw,3.25rem)] leading-[1.05]">Das erwartet dich auf dem SMP.</h2>
          <p className="mt-4 max-w-[56ch] text-ink/80">
            Seit Dezember 2026 läuft hier unser eigenes System. Es ist neu, Preise und Verdienst passen wir noch an.
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f, i) => (
              <li key={f.title} data-reveal style={{ ["--i" as string]: i % 3 }} className="mc-panel p-6">
                <h3 className="mc-title text-[1.25rem] text-aqua">{f.title}</h3>
                <p className="mt-3 text-ink/80">{f.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="rang-title" className="border-t border-line">
        <div className="wrap grid gap-10 py-[var(--section)] md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 id="rang-title" className="mc-title text-[clamp(2rem,1rem+2.6vw,3.25rem)] leading-[1.05]">Ein Level für alles.</h2>
            <p className="mt-4 text-ink/80">
              Ob Survival, Minigame oder Discord: Alles zahlt in dasselbe Aracle-Level ein. Daraus ergibt sich dein Rang, im Spiel und im Discord.
            </p>
            <a href={COMPANY.community} target="_blank" rel="noopener noreferrer" className="link-under mt-5 inline-flex min-h-10 items-center font-medium">
              Profile und Ranglisten&nbsp;<span aria-hidden>↗</span>
            </a>
          </div>
          <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:col-span-7 md:col-start-6">
            {RANKS.map(([name, level]) => (
              <li key={name} className="mc-slot flex items-baseline justify-between gap-3 px-4 py-3">
                <span className="font-semibold">{name}</span>
                <span className="small nums text-muted">ab {level}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="beitreten" aria-labelledby="beitreten-title" className="scroll-mt-20 border-t border-line">
        <div className="wrap grid gap-10 py-[var(--section)] md:grid-cols-12">
          <div className="md:col-span-4">
            <h2 id="beitreten-title" className="mc-title text-[clamp(2rem,1rem+2.6vw,3.25rem)] leading-[1.05]">So kommst du rein.</h2>
            {SMP_DISCORD_INVITE && (
              <a href={SMP_DISCORD_INVITE} target="_blank" rel="noopener noreferrer" className="mc-btn mt-8 inline-flex">
                Discord beitreten <span aria-hidden>↗</span>
              </a>
            )}
          </div>
          <ol className="border-b border-line md:col-span-7 md:col-start-6">
            {steps.map(([k, v], i) => (
              <li key={k} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-t border-line py-5">
                <span aria-hidden className="mc-title text-aqua">{i + 1}</span>
                <span>
                  <span className="block font-semibold">{k}</span>
                  <span className="mt-1 block text-ink/75">{v}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="wrap grid gap-10 border-t border-line py-[var(--section)] md:grid-cols-12">
        <div className="md:col-span-4">
          <h2 id="faq-title" className="mc-title text-[clamp(1.75rem,1rem+2vw,2.5rem)] leading-[1.1]">Häufige Fragen.</h2>
          <p className="mt-4 text-ink/80">Kurz beantwortet, für alle, die neu dazukommen.</p>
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
    </div>
  );
}
