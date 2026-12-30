"use client";

import { usePathname } from "next/navigation";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { GLOBAL_SCOPE, type BotGuild } from "@/lib/bot-types";

// Reiter und Server-Wechsel des Bot-Bereichs. Der gewählte Server bleibt in der Adresse (?g=).
export default function BotNav({ guilds, current, version }: { guilds: BotGuild[]; current: string; version: string | null }) {
  const pathname = usePathname();
  const isGlobal = current === GLOBAL_SCOPE;
  const present = guilds.filter((g) => g.present);
  // Mitglieder und Moderation gibt es nur pro Server: aus "Global" führen sie zum ersten Server.
  const tabGuild = isGlobal ? (present[0]?.id ?? current) : current;
  const listPath = pathname.startsWith("/dashboard/bot/mitglieder/") ? "/dashboard/bot/mitglieder" : pathname;
  const tabs = [
    { href: "/dashboard/bot", label: "Übersicht", on: pathname === "/dashboard/bot", g: current },
    { href: "/dashboard/bot/mitglieder", label: "Mitglieder", on: pathname.startsWith("/dashboard/bot/mitglieder"), g: tabGuild },
    { href: "/dashboard/bot/moderation", label: "Moderation", on: pathname.startsWith("/dashboard/bot/moderation"), g: tabGuild },
  ];
  const scopes = [
    ...present.map((g) => ({ id: g.id, label: g.name, href: `${listPath}?g=${g.id}` })),
    { id: GLOBAL_SCOPE, label: "Global", href: `/dashboard/bot?g=${GLOBAL_SCOPE}` },
  ];

  return (
    <div className="mb-7">
      <nav aria-label="Bot-Bereich" className="dash-tabs">
        {tabs.map((t) => (
          <WaitLink key={t.href} href={`${t.href}?g=${t.g}`} wait aria-current={t.on ? "page" : undefined} className="dash-tab">
            {t.label}
          </WaitLink>
        ))}
      </nav>
      <div className="mt-3 flex flex-wrap items-center gap-x-6">
        <span className="text-sm text-muted">Server</span>
        <div role="group" aria-label="Server wählen" className="flex flex-wrap items-center gap-x-5">
          {scopes.map((s) => (
            <WaitLink
              key={s.id}
              href={s.href}
              wait
              aria-current={s.id === current ? "true" : undefined}
              className={`inline-flex min-h-10 items-center gap-2 text-sm transition-colors active:opacity-70 ${s.id === current ? "text-aqua" : "text-muted hover:text-ink"}`}
            >
              {s.label}
            </WaitLink>
          ))}
        </div>
        {version && <span className="nums ml-auto text-sm text-muted">Bot v{version}</span>}
      </div>
    </div>
  );
}
