import type { IconName } from "@/components/dashboard/ui/Icon";
import { canAccess, type Permission } from "@/lib/permissions";

// Navigation und Schnellsuche. Reine Daten ohne Server-Code: beide zeigen genau das,
// was die Person öffnen darf. Verbindlich prüft trotzdem jede Seite selbst.

export interface Rights {
  is_admin: boolean;
  permissions: readonly Permission[];
}

export interface NavItem {
  href: string;
  label: string;
  icon?: IconName;
}

export interface NavGroup {
  /** Leer bei der ersten Gruppe, sie braucht keine Überschrift */
  label: string;
  items: NavItem[];
}

const NO_RIGHTS: Rights = { is_admin: false, permissions: [] };

// Was alle haben, steht zuoberst. So steht die Navigation sofort, und beim Eintreffen
// der Rechte kommen die übrigen Gruppen unten dazu, ohne dass etwas verrutscht.
export function navGroups(rights: Rights | null): NavGroup[] {
  const r = rights ?? NO_RIGHTS;
  const groups: NavGroup[] = [
    {
      label: "",
      items: [
        { href: "/dashboard", label: "Übersicht", icon: "home" },
        { href: "/dashboard/projekte", label: "Projekte", icon: "folder" },
        { href: "/dashboard/profil", label: "Mein Profil", icon: "user" },
      ],
    },
    {
      label: "Kommunikation",
      items: [
        ...(canAccess(r, "anfragen") ? [{ href: "/dashboard/anfragen", label: "Anfragen", icon: "inbox" as const }] : []),
        ...(canAccess(r, "news") ? [{ href: "/dashboard/news", label: "News", icon: "news" as const }] : []),
        ...(canAccess(r, "bot") ? [{ href: "/dashboard/bot", label: "Discord-Bot", icon: "chat" as const }] : []),
      ],
    },
    {
      label: "Verwaltung",
      items: r.is_admin
        ? [
            { href: "/dashboard/mitglieder", label: "Mitglieder und Rechte", icon: "user" },
            { href: "/dashboard/team", label: "Team", icon: "team" },
            { href: "/dashboard/status", label: "Status und Alarm", icon: "pulse" },
          ]
        : [],
    },
  ];
  return groups.filter((g) => g.items.length > 0);
}

export const isActive = (pathname: string, href: string) =>
  href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

// ─────────────────────────────────────────────
// Schnellsuche
// ─────────────────────────────────────────────

export type SearchGroup = "Seiten" | "Aktionen" | "Projekte" | "Team";
export const SEARCH_GROUPS: SearchGroup[] = ["Seiten", "Aktionen", "Projekte", "Team"];

export interface SearchItem {
  id: string;
  group: SearchGroup;
  label: string;
  /** Klein rechts daneben, z. B. Status oder Rolle */
  hint?: string;
  href?: string;
  /** Statt eines Ziels eine Handlung */
  action?: "signout";
  /** Weitere Wörter, unter denen der Eintrag gefunden wird */
  keywords?: string;
}

/** Schnellaktionen, auch für die Übersicht. */
export function quickActions(rights: Rights | null): NavItem[] {
  const r = rights ?? NO_RIGHTS;
  return [
    ...(canAccess(r, "news") ? [{ href: "/dashboard/news/neu", label: "News schreiben" }] : []),
    ...(canAccess(r, "projekte") ? [{ href: "/dashboard/projekte?neu=1", label: "Projekt anlegen" }] : []),
    ...(r.is_admin ? [{ href: "/dashboard/team?neu=1", label: "Mitglied anlegen" }] : []),
  ];
}

const PAGE_KEYWORDS: Record<string, string> = {
  "/dashboard": "start home aufgaben",
  "/dashboard/projekte": "changelog einträge",
  "/dashboard/profil": "foto zitat social discord verknüpfen",
  "/dashboard/anfragen": "kontakt kunden inbox archiv",
  "/dashboard/news": "beiträge entwürfe discord",
  "/dashboard/bot": "discord statistik ränge",
  "/dashboard/team": "mitglieder rechte profile",
  "/dashboard/status": "ausfall störung monitoring alarm",
};

/** Feste Einträge der Schnellsuche. Projekte und Personen lädt sie beim Öffnen nach. */
export function searchItems(rights: Rights | null): SearchItem[] {
  const pages: NavItem[] = navGroups(rights).flatMap((g) => g.items);
  const bot: NavItem[] = canAccess(rights, "bot")
    ? [
        { href: "/dashboard/bot/mitglieder", label: "Discord-Mitglieder" },
        { href: "/dashboard/bot/moderation", label: "Moderation und Tickets" },
      ]
    : [];
  return [
    ...[...pages, ...bot].map((p): SearchItem => ({
      id: p.href,
      group: "Seiten",
      label: p.label,
      href: p.href,
      keywords: PAGE_KEYWORDS[p.href],
    })),
    ...quickActions(rights).map((a): SearchItem => ({ id: a.href, group: "Aktionen", label: a.label, href: a.href, keywords: "neu erstellen" })),
    { id: "website", group: "Aktionen", label: "Website ansehen", href: "/", keywords: "aracle.ch startseite" },
    { id: "statusseite", group: "Aktionen", label: "Öffentliche Statusseite ansehen", href: "/status", keywords: "uptime" },
    { id: "signout", group: "Aktionen", label: "Abmelden", action: "signout", keywords: "logout ausloggen" },
  ];
}

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

/** Alle Wörter müssen vorkommen. Treffer am Anfang stehen vor Treffern in der Mitte. */
export function searchFilter(items: SearchItem[], query: string, perGroup = 7): SearchItem[] {
  const words = norm(query).split(/\s+/).filter(Boolean);
  // Ohne Eingabe nur Seiten und Aktionen, sonst wird die Liste unübersichtlich
  if (!words.length) return items.filter((i) => i.group === "Seiten" || i.group === "Aktionen");

  const scored = items.flatMap((item) => {
    const label = norm(item.label);
    const rest = norm(`${item.hint ?? ""} ${item.keywords ?? ""}`);
    let score = 0;
    for (const w of words) {
      if (label.startsWith(w)) score += 0;
      else if (label.includes(` ${w}`) || label.includes(`-${w}`)) score += 1;
      else if (label.includes(w)) score += 2;
      else if (rest.includes(w)) score += 4;
      else return [];
    }
    return [{ item, score }];
  });
  return SEARCH_GROUPS.flatMap((g) =>
    scored
      .filter((s) => s.item.group === g)
      .sort((a, b) => a.score - b.score)
      .slice(0, perGroup)
      .map((s) => s.item),
  );
}
