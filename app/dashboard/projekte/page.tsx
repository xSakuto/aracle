import { redirect } from "next/navigation";
import NewProject from "@/components/dashboard/projects/NewProject";
import ProjectList, { type ProjectListRow } from "@/components/dashboard/projects/ProjectList";
import { Empty, PageHead, Problem } from "@/components/dashboard/ui/Page";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { loadAllProjects } from "@/lib/dashboard/data";
import { canAccess } from "@/lib/permissions";
import { requireMember } from "@/lib/session";

export const metadata = { title: "Projekte" };

// Mit der Berechtigung "projekte" alle Projekte, sonst nur die eigenen
// (dort darf man den Changelog führen).
export default async function ProjectsAdminPage({ searchParams }: { searchParams: Promise<{ neu?: string }> }) {
  const [{ supabase, me }, { neu }] = await Promise.all([requireMember(), searchParams]);
  if (!me) redirect("/dashboard");
  const canEdit = canAccess(me, "projekte");

  const [{ projects, hidden, editedAt }, { data: counts, error }] = await Promise.all([
    loadAllProjects(),
    supabase.from("project_updates").select("project_slug"),
  ]);
  const updates = new Map<string, number>();
  for (const r of (counts ?? []) as { project_slug: string }[]) updates.set(r.project_slug, (updates.get(r.project_slug) ?? 0) + 1);
  const mine = new Set(me.projects.map((p) => p.slug));

  const rows: ProjectListRow[] = projects
    .filter((p) => canEdit || mine.has(p.slug))
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      category: p.category,
      status: p.status,
      mark: p.mark ?? null,
      hidden: hidden.has(p.slug),
      mine: mine.has(p.slug),
      updates: updates.get(p.slug) ?? 0,
      editedAt: editedAt.get(p.slug) ?? null,
    }));

  return (
    <>
      <PageHead
        title="Projekte"
        help={canEdit ? "Texte, Bilder und Status der Projekte pflegen und den Changelog führen." : "Für deine Projekte kannst du hier den Changelog führen."}
        action={canEdit && !error && !neu && <WaitLink href="/dashboard/projekte?neu=1" className="dash-btn">Neues Projekt</WaitLink>}
      />
      {canEdit && !error && neu && <NewProject />}
      {error && (
        <div className="mb-10">
          <Problem title="Datenbank noch nicht vorbereitet">
            Führ <code>supabase/2026-10-projects.sql</code> einmal im Supabase SQL-Editor aus. Bis dahin zeigt die Website die Projekte aus dem Code.
          </Problem>
        </div>
      )}
      {rows.length === 0 ? (
        <Empty title="Noch keinem Projekt zugeordnet">Sobald dich Joel einem Projekt zuordnet, kannst du hier Einträge schreiben.</Empty>
      ) : (
        <ProjectList rows={rows} />
      )}
    </>
  );
}
