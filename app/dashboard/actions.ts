"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { projects } from "@/data/projects";
import { getProjectRows } from "@/lib/projects";
import { cleanPage, DEFAULT_ACCENT, isEmptyPage } from "@/data/profile-page";
import { cleanSocials } from "@/data/socials";
import { missingColumn, PERMISSIONS, requireAdmin, requireMember, type Permission } from "@/lib/session";
import { siteUrl } from "@/lib/site-url";

export type SaveState = { ok?: boolean; error?: string; at?: number };

const HEX = /^#[0-9a-f]{6}$/i;
const staticSlugs = new Set(projects.map((p) => p.slug));

function text(form: FormData, key: string, max: number) {
  return String(form.get(key) ?? "").trim().slice(0, max);
}

function parseJson(form: FormData, key: string): unknown {
  try {
    return JSON.parse(String(form.get(key) ?? "[]"));
  } catch {
    return [];
  }
}

function slugify(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "mitglied";
}

// Felder, die jede:r am eigenen Profil ändern darf.
function ownFields(form: FormData) {
  const name = text(form, "name", 80);
  const accent = text(form, "accent", 7);
  const photo = text(form, "photo_url", 500);
  return {
    name,
    bio: text(form, "bio", 400),
    accent: HEX.test(accent) ? accent : DEFAULT_ACCENT,
    photo_url: photo && (photo.startsWith("https://") || photo.startsWith("/")) ? photo : null,
    socials: cleanSocials(parseJson(form, "socials")),
    ...extraFields(form),
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Felder, die erst mit späteren Datenbank-Updates dazukamen.
function extraFields(form: FormData) {
  const mail = text(form, "contact_email", 200).toLowerCase();
  const page = cleanPage(parseJson(form, "page"));
  return {
    // Ohne eigenes Zutun bleibt das Feld leer
    ...(form.has("page") ? { page: isEmptyPage(page) ? null : page } : {}),
    quote: text(form, "quote", 200),
    contact_email: EMAIL.test(mail) ? mail : null,
    location: text(form, "location", 80),
  };
}

// Neuste zuerst: fehlt eine Spalte in der Datenbank, wird der Rest trotzdem gespeichert.
const LATER_COLUMNS = [
  { file: "supabase/2026-12-profil-seite.sql", keys: ["page"], what: "Gestaltung, Titel, Status, Konten und Abzeichen" },
  { file: "supabase/2026-10-projects.sql", keys: ["location", "member_since"], what: "Ort und «Dabei seit»" },
  { file: "supabase/2026-10-profile-quote.sql", keys: ["quote", "contact_email"], what: "Zitat und Kontakt-Mail" },
];

async function updateProfile(
  supabase: Awaited<ReturnType<typeof requireMember>>["supabase"],
  id: string,
  fields: Record<string, unknown>,
) {
  let rest = fields;
  let res = await supabase.from("profiles").update(rest).eq("id", id);
  const lost: string[] = [];
  for (const { file, keys, what } of LATER_COLUMNS) {
    if (!(res.error && missingColumn(res.error))) break;
    // Leere Felder fehlen niemandem, dafür braucht es keinen Hinweis
    if (keys.some((k) => rest[k])) lost.push(`${what} (${file})`);
    rest = Object.fromEntries(Object.entries(rest).filter(([k]) => !keys.includes(k)));
    res = await supabase.from("profiles").update(rest).eq("id", id);
  }
  return {
    error: res.error,
    pending: !res.error && lost.length ? `Der Rest ist gespeichert, es fehlt noch das Datenbank-Update für: ${lost.join(", ")}.` : "",
  };
}

function refreshPublic() {
  revalidatePath("/", "layout");
}

export async function saveOwnProfile(_prev: SaveState, form: FormData): Promise<SaveState> {
  const { supabase, me } = await requireMember();
  if (!me) return { error: "Dein Login ist noch keinem Teamprofil zugeordnet." };
  const fields = ownFields(form);
  if (!fields.name) return { error: "Der Name darf nicht leer sein." };

  const { error, pending } = await updateProfile(supabase, me.id, fields);
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` };
  refreshPublic();
  revalidatePath("/dashboard", "layout");
  return pending ? { error: pending } : { ok: true, at: Date.now() };
}

export async function saveMember(_prev: SaveState, form: FormData): Promise<SaveState> {
  const { supabase, me } = await requireAdmin();
  const id = text(form, "id", 64);
  const fields = ownFields(form);
  if (!fields.name) return { error: "Der Name darf nicht leer sein." };
  const email = text(form, "email", 200).toLowerCase();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Die E-Mail-Adresse ist ungültig." };
  }

  const permissions = form
    .getAll("permissions")
    .map(String)
    .filter((p): p is Permission => (PERMISSIONS as readonly string[]).includes(p));

  const { error, pending } = await updateProfile(supabase, id, {
      ...fields,
      role: text(form, "role", 80),
      email: email || null,
      is_lead: form.get("is_lead") === "on",
      // Sich selbst die Admin-Rechte entziehen geht nicht, sonst sperrt man sich aus.
      is_admin: id === me.id ? true : form.get("is_admin") === "on",
      visible: form.get("visible") === "on",
      listed: form.get("listed") === "on",
      permissions,
      sort: Number.parseInt(text(form, "sort", 6), 10) || 100,
      member_since: /^\d{4}-\d{2}-\d{2}$/.test(text(form, "member_since", 10)) ? text(form, "member_since", 10) : null,
    });
  if (error) {
    const dup = /duplicate|unique/i.test(error.message);
    return { error: dup ? "Diese E-Mail ist schon einem anderen Profil zugeordnet." : `Speichern fehlgeschlagen: ${error.message}` };
  }

  // Projekt-Tags komplett ersetzen. Auch im Dashboard neu angelegte Projekte sind erlaubt.
  const projectSlugs = new Set([...staticSlugs, ...(await getProjectRows()).map((r) => r.slug)]);
  const tags = (parseJson(form, "projects") as { slug?: string; role?: string }[])
    .filter((t) => t && projectSlugs.has(String(t.slug)))
    .map((t) => ({ profile_id: id, project_slug: String(t.slug), role: String(t.role ?? "").slice(0, 60) }));
  const del = await supabase.from("project_members").delete().eq("profile_id", id);
  if (del.error) return { error: `Projekte nicht gespeichert: ${del.error.message}` };
  if (tags.length) {
    const ins = await supabase.from("project_members").insert(tags);
    if (ins.error) return { error: `Projekte nicht gespeichert: ${ins.error.message}` };
  }

  refreshPublic();
  revalidatePath("/dashboard", "layout");
  return pending ? { error: pending } : { ok: true, at: Date.now() };
}

export async function createMember(_prev: SaveState, form: FormData): Promise<SaveState> {
  const { supabase } = await requireAdmin();
  const name = text(form, "name", 80);
  const email = text(form, "email", 200).toLowerCase();
  if (!name) return { error: "Gib einen Namen ein." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Die E-Mail-Adresse ist ungültig." };
  }

  // Eindeutigen Slug finden.
  const base = slugify(name);
  const { data: taken } = await supabase.from("profiles").select("slug").like("slug", `${base}%`);
  const used = new Set((taken ?? []).map((r) => r.slug));
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;

  const { data, error } = await supabase
    .from("profiles")
    .insert({
      name,
      slug,
      email: email || null,
      role: text(form, "role", 80),
      visible: false,
      sort: 100,
    })
    .select("id")
    .single();
  if (error) {
    const dup = /duplicate|unique/i.test(error.message);
    return { error: dup ? "Diese E-Mail ist schon einem Profil zugeordnet." : `Anlegen fehlgeschlagen: ${error.message}` };
  }
  revalidatePath("/dashboard/team");
  redirect(`/dashboard/team/${data.id}?neu=1`);
}

// Discord zusätzlich zum bestehenden Login verknüpfen (Profil ist schon per E-Mail eingeloggt).
export async function linkDiscord() {
  const { supabase } = await requireMember();
  const { data, error } = await supabase.auth.linkIdentity({
    provider: "discord",
    options: { redirectTo: `${await siteUrl()}/auth/callback?weiter=%2Fdashboard%2Fprofil` },
  });
  if (error || !data?.url) {
    redirect(`/dashboard/profil?fehler=${error && /manual linking/i.test(error.message) ? "discord-manual" : "discord-link"}`);
  }
  redirect(data.url);
}

// Discord-Verknüpfung wieder entfernen (Login per E-Mail bleibt bestehen).
export async function unlinkDiscord() {
  const { supabase } = await requireMember();
  const { data } = await supabase.auth.getUserIdentities();
  const discord = data?.identities.find((i) => i.provider === "discord");
  if (discord) {
    const { error } = await supabase.auth.unlinkIdentity(discord);
    if (error) redirect("/dashboard/profil?fehler=discord-unlink");
    await supabase
      .from("profiles")
      .update({ discord_id: null, discord_username: null })
      .eq("user_id", (await supabase.auth.getUser()).data.user?.id ?? "");
  }
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/profil");
}

export async function deleteMember(form: FormData) {
  const { supabase, me } = await requireAdmin();
  const id = text(form, "id", 64);
  if (id === me.id) redirect(`/dashboard/team/${id}?fehler=selbst`);
  await supabase.from("profiles").delete().eq("id", id);
  refreshPublic();
  revalidatePath("/dashboard/team");
  redirect("/dashboard/team?geloescht=1");
}
