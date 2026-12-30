import { notFound } from "next/navigation";
import Contours from "@/components/alpine/Contours";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { Notice, PageHead } from "@/components/dashboard/ui/Page";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";
import { profileTiles } from "@/components/team/profileTiles";
import { loadAllProjects } from "@/lib/dashboard/data";
import { getActivity } from "@/lib/profile";
import { requireAdmin, toProfile, withProfileColumns } from "@/lib/session";
import { deleteMember, saveMember } from "../../actions";

export const metadata = { title: "Profil bearbeiten" };

export default async function EditMemberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ neu?: string; fehler?: string }>;
}) {
  const [{ supabase, me }, { id }, { neu, fehler }] = await Promise.all([requireAdmin(), params, searchParams]);
  // loadAllProjects enthält auch versteckte und im Dashboard angelegte Projekte
  const [{ projects }, { data: row }, { data: members }] = await Promise.all([
    loadAllProjects(),
    withProfileColumns((cols) => supabase.from("profiles").select(cols).eq("id", id).maybeSingle()),
    supabase.from("project_members").select("profile_id, project_slug, role").eq("profile_id", id),
  ]);
  if (!row) notFound();
  const profile = toProfile(row as unknown as Parameters<typeof toProfile>[0], members ?? []);
  const { activity, ...counts } = await getActivity(profile.id, projects);

  return (
    <>
      <PageHead title={profile.name} help={profile.role || undefined} back={{ href: "/dashboard/team", label: "Team" }} />
      {neu && <Notice>Angelegt. Ergänze Projekte und hake unter «Verwaltung» an, wo die Person erscheint.</Notice>}
      {fehler === "selbst" && <Notice tone="error">Dein eigenes Profil kannst du nicht löschen.</Notice>}

      <ProfileForm
        profile={profile}
        action={saveMember}
        admin
        projects={projects.map((p) => ({ slug: p.slug, title: p.title }))}
        tiles={profileTiles(projects)}
        lines={<Contours label={false} />}
        activity={activity}
        counts={counts}
        startTab={neu ? "verwaltung" : undefined}
      />

      {profile.id !== me.id && (
        <details className="mt-8">
          <summary className="w-fit cursor-pointer text-danger underline-offset-4 hover:underline active:opacity-70">Profil löschen</summary>
          <form action={deleteMember} className="mt-4 flex flex-wrap items-center gap-4">
            <input type="hidden" name="id" value={profile.id} />
            <p className="dash-help max-w-[36rem]">
              Entfernt {profile.name} von der Teamseite und aus allen Projekten. Das lässt sich nicht rückgängig machen.
            </p>
            <SubmitButton busy="Löscht…" className="dash-btn dash-btn-danger">Ja, {profile.name} löschen</SubmitButton>
          </form>
        </details>
      )}
    </>
  );
}
