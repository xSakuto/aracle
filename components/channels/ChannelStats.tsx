"use client";

import { useEffect, useState } from "react";
import SocialIcon from "@/components/SocialIcon";
import { SOCIAL_LABELS } from "@/data/socials";
import type { ChannelBrand } from "@/data/channels";
import type { BrandStats, ChannelStat } from "@/lib/channels";

// Alle Kanäle einer Marke zusammengezählt, darunter jeder Kanal einzeln.
// Startwert kommt vom Server, im Browser wird jede Minute nachgefragt.

const fmt = new Intl.NumberFormat("de-CH");
const time = new Intl.DateTimeFormat("de-CH", {
  day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Zurich",
});
const day = new Intl.DateTimeFormat("de-CH", { day: "numeric", month: "numeric", year: "numeric", timeZone: "Europe/Zurich" });

function detail(c: ChannelStat) {
  if (c.platform === "youtube") {
    return [c.views !== undefined && `${fmt.format(c.views)} Aufrufe`, c.videos !== undefined && `${fmt.format(c.videos)} Videos`];
  }
  if (c.platform === "tiktok") {
    return [
      c.views !== undefined && `${fmt.format(c.views)} Aufrufe (neuste ${c.videos ?? ""} Videos)`,
      c.likes !== undefined && `${fmt.format(c.likes)} Likes`,
    ];
  }
  return ["Livestreams"];
}

export default function ChannelStats({ brand, initial, title }: { brand: ChannelBrand; initial: BrandStats; title: string }) {
  const [stats, setStats] = useState(initial);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/channels/${brand}`);
        if (res.ok && alive) setStats((await res.json()) as BrandStats);
      } catch {
        // Letzter Stand bleibt stehen
      }
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [brand]);

  const totals = [
    { value: stats.views, label: "Aufrufe" },
    { value: stats.followers, label: "Abonnenten und Follower" },
    { value: stats.likes, label: "Likes auf TikTok" },
  ].filter((t) => t.value > 0);

  return (
    <section aria-labelledby="kanaele-title" className="wrap py-[calc(var(--section)*0.7)]">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 id="kanaele-title" className="head">{title}</h2>
        <p className="small text-muted">
          Stand <time dateTime={stats.at} className="nums">{time.format(new Date(stats.at))}</time>
        </p>
      </div>

      <dl className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-3">
        {totals.map((t) => (
          <div key={t.label} className="flex flex-col-reverse justify-end border-t border-line pt-5">
            <dt className="mt-3 text-muted">{t.label}</dt>
            <dd className="nums font-[family-name:var(--font-display)] text-[clamp(2.75rem,1.4rem+3.6vw,5rem)] font-[600] leading-[0.95] tracking-[-0.045em]">
              {fmt.format(t.value)}
            </dd>
          </div>
        ))}
      </dl>

      <ul className="mt-12 border-b border-line">
        {stats.channels.map((c) => (
          <li key={c.platform}>
            <a
              href={c.url}
              target="_blank"
              rel="noopener noreferrer"
              className="seg-host group relative grid grid-cols-[1.75rem_1fr_auto] items-center gap-x-4 gap-y-1 border-t border-line py-4 transition-colors hover:text-aqua focus-visible:text-aqua active:opacity-70 md:grid-cols-[1.75rem_14rem_1fr_auto]"
            >
              <span aria-hidden className="seg seg-top" />
              <SocialIcon type={c.platform} className="h-6 w-6 text-ink/80 transition-colors group-hover:text-aqua" />
              <span>
                <span className="block font-semibold tracking-[-0.015em]">{SOCIAL_LABELS[c.platform]}</span>
                <span className="small block text-muted">@{c.handle}</span>
              </span>
              <span className="small nums col-start-2 row-start-2 text-ink/70 md:col-start-3 md:row-start-1">
                {[...detail(c), c.stale && `Stand ${day.format(new Date(c.at))}`].filter(Boolean).join(", ")}
              </span>
              <span className="nums col-start-3 row-start-1 text-right md:col-start-4">
                <span className="font-semibold">{fmt.format(c.followers)}</span>{" "}
                <span className="small text-muted">{c.platform === "youtube" ? "Abos" : "Follower"}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="small mt-4 max-w-[62ch] text-muted">
        Öffentliche Zahlen, alle zehn Minuten neu abgefragt. Antwortet eine Plattform nicht, steht ihr letzter
        Stand dabei. TikTok nennt Aufrufe nur für die
        neusten Videos, die echte Summe liegt also höher.
      </p>
    </section>
  );
}
