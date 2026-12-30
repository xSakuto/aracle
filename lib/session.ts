import { cache } from "react";
import { redirect } from "next/navigation";
import { cleanSocials, type Social } from "@/data/socials";
import { asAccent, cleanPage, type ProfilePage } from "@/data/profile-page";
import { canAccess, PERMISSIONS, PERMISSION_LABELS, type Permission } from "@/lib/permissions";
import { createSessionClient } from "@/lib/supabase/server";

export { PERMISSIONS, PERMISSION_LABELS, type Permission };

export interface FullProfile {
  id: string;
  user_id: string | null;
  email: string | null;
  slug: string;
  name: string;
  role: string;
  bio: string;
  accent: string;
  photo_url: string | null;
  socials: Social[];
  /** Persönliches Zitat, öffentlich */
  quote: string;
  /** Öffentliche Kontaktadresse, nicht die Login-Adresse */
  contact_email: string | null;
  /** Discord-Benutzername, gesetzt beim ersten Login mit Discord */
  discord_username: string | null;
  is_lead: boolean;
  is_admin: boolean;
  visible: boolean;
  /** Auf der /team-Übersicht gezeigt. Getrennt von "visible": jemand kann lesbar
   *  (z. B. für eine einzelne Projektseite) sein, ohne auf /team zu stehen. */
  listed: boolean;
  /** Einzeln freigeschaltete Dashboard-Bereiche für Nicht-Admins, z. B. ["bot"]. */
  permissions: Permission[];
  sort: number;
  /** ISO-Datum, seit wann dabei. Setzt nur ein Admin. Erst mit supabase/2026-10-projects.sql. */
  member_since: string | null;
  /** Ort fürs öffentliche Profil */
  location: string;
  /** Eigene Gestaltung vom Profil. Erst mit supabase/2026-12-profil-seite.sql. */
  page: ProfilePage;
  projects: { slug: string; role: string }[];
}

export const LEGACY_COLUMNS =
  "id, user_id, email, slug, name, role, bio, accent, photo_url, socials, is_lead, is_admin, visible, sort";
export const FULL_COLUMNS = `${LEGACY_COLUMNS}, quote, contact_email, discord_username, permissions, listed`;
/** Mit den Profilfeldern aus supabase/2026-10-projects.sql */
export const PROFILE_V2_COLUMNS = `${FULL_COLUMNS}, member_since, location`;
/** Mit der eigenen Gestaltung aus supabase/2026-12-profil-seite.sql */
export const PROFILE_V3_COLUMNS = `${PROFILE_V2_COLUMNS}, page`;

/** Spalte fehlt noch, weil supabase/2026-10-profile-quote.sql nicht ausgeführt ist. */
export function missingColumn(err: { code?: string; message?: string } | null | undefined) {
  if (!err) return false;
  return err.code === "42703" || err.code === "PGRST204" || /column .* does not exist|could not find .* column/i.test(err.message ?? "");
}

/** Führt eine Profil-Abfrage aus und fällt ohne die neuen Spalten zurück, falls die Datenbank sie noch nicht kennt. */
export async function withProfileColumns<T extends { error: { code?: string; message?: string } | null }>(
  run: (columns: string) => PromiseLike<T>,
  ...columnSets: string[]
): Promise<T> {
  // Vom neusten zum ältesten Spaltensatz, bis die Datenbank ihn kennt.
  const sets = columnSets.length ? columnSets : [PROFILE_V3_COLUMNS, PROFILE_V2_COLUMNS, FULL_COLUMNS, LEGACY_COLUMNS];
  let res = await run(sets[0]);
  for (const cols of sets.slice(1)) {
    if (!(res.error && missingColumn(res.error))) break;
    res = await run(cols);
  }
  return res;
}

type Row = Omit<FullProfile, "socials" | "projects" | "quote" | "contact_email" | "discord_username" | "permissions" | "listed" | "member_since" | "location" | "page"> & {
  page?: unknown;
  member_since?: string | null;
  location?: string | null;
  socials: unknown;
  quote?: string | null;
  contact_email?: string | null;
  discord_username?: string | null;
  permissions?: Permission[] | null;
  listed?: boolean | null;
};

export function toProfile(
  row: Row,
  members: { profile_id: string; project_slug: string; role: string }[],
): FullProfile {
  return {
    ...row,
    accent: asAccent(row.accent),
    page: cleanPage(row.page),
    socials: cleanSocials(row.socials),
    quote: row.quote ?? "",
    contact_email: row.contact_email ?? null,
    discord_username: row.discord_username ?? null,
    permissions: row.permissions ?? [],
    listed: row.listed ?? true,
    member_since: row.member_since ?? null,
    location: row.location ?? "",
    projects: members
      .filter((m) => m.profile_id === row.id)
      .map((m) => ({ slug: m.project_slug, role: m.role })),
  };
}

type Membership = { profile_id: string; project_slug: string; role: string };

type SessionClient = Awaited<ReturnType<typeof createSessionClient>>;

// Teamprofil samt Projekt-Zuordnungen, möglichst in einer einzigen Abfrage.
async function loadProfile(supabase: SessionClient, userId: string): Promise<FullProfile | null> {
  const joined = await withProfileColumns((cols) =>
    supabase
      .from("profiles")
      .select(`${cols}, project_members(profile_id, project_slug, role)`)
      .eq("user_id", userId)
      .maybeSingle(),
  );
  if (!joined.error) {
    if (!joined.data) return null;
    const { project_members, ...row } = joined.data as unknown as Row & { project_members: Membership[] | null };
    return toProfile(row as Row, project_members ?? []);
  }

  // Rückfall auf zwei Abfragen, falls die Datenbank die Verknüpfung nicht auflösen kann.
  const { data: row } = await withProfileColumns((cols) =>
    supabase.from("profiles").select(cols).eq("user_id", userId).maybeSingle(),
  );
  if (!row) return null;
  const { data: members } = await supabase
    .from("project_members")
    .select("profile_id, project_slug, role")
    .eq("profile_id", (row as unknown as Row).id);
  return toProfile(row as unknown as Row, members ?? []);
}

/** Benutzer-ID aus dem Token, ungeprüft. Nur um die Profilabfrage früher zu starten. */
function claimedUserId(token: string): string | null {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")) as { sub?: unknown };
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

// Eingeloggte Person samt ihrem Teamprofil. Ohne Login geht es zur Anmeldung.
// cache(): Layout, Seite und Unterkomponenten teilen sich pro Anfrage ein Ergebnis,
// statt Login und Profil jedes Mal neu bei Supabase abzufragen.
export const requireMember = cache(async () => {
  const supabase = await createSessionClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const token = session?.access_token;
  if (!token) redirect("/login");

  // Prüfung des Logins und Profil laufen gleichzeitig. Verbindlich ist allein getUser():
  // das Profil zählt nur, wenn Supabase genau diese Person bestätigt.
  const claimed = claimedUserId(token);
  const [auth, early] = await Promise.all([
    supabase.auth.getUser(token),
    claimed ? loadProfile(supabase, claimed) : null,
  ]);
  const user = auth.data.user;
  if (!user) redirect("/login");

  const me = claimed === user.id ? early : await loadProfile(supabase, user.id);
  return { supabase, user, me };
});

export async function requireAdmin() {
  const ctx = await requireMember();
  if (!ctx.me?.is_admin) redirect("/dashboard");
  return ctx as typeof ctx & { me: FullProfile };
}

/** Wie requireAdmin, lässt aber auch Leute mit genau dieser einzelnen Berechtigung durch. */
export async function requirePermission(perm: Permission) {
  const ctx = await requireMember();
  if (!canAccess(ctx.me, perm)) redirect("/dashboard");
  return ctx as typeof ctx & { me: FullProfile };
}
