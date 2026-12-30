import AddMember from "@/components/dashboard/AddMember";
import TeamTable, { type TeamRow } from "@/components/dashboard/TeamTable";
import { Empty, Notice, PageHead, Problem } from "@/components/dashboard/ui/Page";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { loadAllProjects } from "@/lib/dashboard/data";
import { count, dateTime } from "@/lib/dashboard/format";
import { PERMISSION_LABELS, requireAdmin, toProfile, withProfileColumns } from "@/lib/session";

export const metadata = { title: "Team" };

export default async function TeamAdminPage({ searchParams }: { searchParams: Promise<{ geloescht?: string; neu?: string }> }) {
  const [{ supabase }, { geloescht, neu }] = await Promise.all([requireAdmin(), searchParams]);
  const [{ projects }, { data: rows, error }, { data: members }, { data: logins }] = await Promise.all([
    loadAllProjects(),
    withProfileColumns((cols) => supabase.from("profiles").select(cols).order("is_lead", { ascending: false }).order("sort").order("name")),
    supabase.from("project_members").select("profile_id, project_slug, role"),
    supabase.rpc("team_logins"),
  ]);
  const titles = new Map(projects.map((p) => [p.slug, p.title]));
  const lastLogin = new Map(
    ((logins ?? []) as { profile_id: string; last_sign_in_at: string | null }[]).map((r) => [r.profile_id, r.last_sign_in_at]),
  );

  const team = (rows ?? []).map((r): TeamRow => {
    const m = toProfile(r as unknown as Parameters<typeof toProfile>[0], members ?? []);
    const last = lastLogin.get(m.id);
    return {
      id: m.id,
      name: m.name,
      role: m.role,
      admin: m.is_admin,
      photo: m.photo_url,
      accent: m.accent,
      projects: m.projects.map((p) => titles.get(p.slug) ?? p.slug),
      rights: m.permissions.map((p) => PERMISSION_LABELS[p]),
      login: m.user_id ? "aktiv" : m.email ? "eingeladen" : "ohne",
      lastLogin: last ? dateTime(last) : "",
      website: !m.visible ? "versteckt" : m.listed ? "sichtbar" : "projektseiten",
    };
  });

  return (
    <>
      <PageHead
        title="Team"
        help={error ? undefined : `${count(team.length, "Profil", "Profile")}, ${team.filter((m) => m.website !== "versteckt").length} davon auf der Website sichtbar.`}
        action={!neu && <WaitLink href="/dashboard/team?neu=1" className="dash-btn">Neues Mitglied</WaitLink>}
      />
      {geloescht && <Notice>Profil gelöscht.</Notice>}
      {neu && <AddMember />}
      {error ? (
        <Problem title="Team konnte nicht geladen werden">{error.message}</Problem>
      ) : team.length === 0 ? (
        <Empty title="Noch keine Profile">Mit «Neues Mitglied» legst du das erste an.</Empty>
      ) : (
        <TeamTable rows={team} />
      )}
    </>
  );
}
