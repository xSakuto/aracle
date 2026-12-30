import { notFound, redirect } from "next/navigation";
import ProjectForm from "@/components/dashboard/projects/ProjectForm";
import UpdateEditor, { type UpdateDraft } from "@/components/dashboard/projects/UpdateEditor";
import { Notice, PageHead, Problem } from "@/components/dashboard/ui/Page";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";
import { PILLARS, projectHref, projects as staticProjects, STATUS_ORDER } from "@/data/projects";
import { loadAllProjects } from "@/lib/dashboard/data";
import { canAccess } from "@/lib/permissions";
import { requireMember } from "@/lib/session";
import { isoToZurichLocal } from "@/lib/zurich-time";
import { resetProject, saveProject } from "../actions";

export const metadata = { title: "Projekt bearbeiten" };

type Row = {
  id: string;
  version: string;
  title: string;
  body: string;
  published: boolean;
  published_at: string;
  author: { name: string } | null;
};

export default async function ProjectEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ neu?: string; zurueckgesetzt?: string }>;
}) {
  const [{ slug }, { neu, zurueckgesetzt }, { supabase, me }] = await Promise.all([params, searchParams, requireMember()]);
  if (!me) redirect("/dashboard");

  const canEdit = canAccess(me, "projekte");
  const isMember = me.projects.some((p) => p.slug === slug);
  if (!canEdit && !isMember) redirect("/dashboard/projekte");

  const [{ projects, hidden, editedAt }, { data, error }] = await Promise.all([
    loadAllProjects(),
    supabase
      .from("project_updates")
      .select("id, version, title, body, published, published_at, author:profiles(name)")
      .eq("project_slug", slug)
      .order("published_at", { ascending: false })
      .limit(100),
  ]);
  const project = projects.find((p) => p.slug === slug);
  if (!project) notFound();
  const isCustom = !staticProjects.some((p) => p.slug === slug);
  const entries: UpdateDraft[] = ((data ?? []) as unknown as Row[]).map((r) => ({
    id: r.id,
    version: r.version,
    title: r.title,
    body: r.body,
    published: r.published,
    publishedLocal: isoToZurichLocal(r.published_at),
    authorName: r.author?.name,
  }));

  return (
    <>
      <PageHead
        title={project.title}
        back={{ href: "/dashboard/projekte", label: "Projekte" }}
        action={
          <>
            {canEdit && <a href="#changelog" className="dash-btn-quiet">Zum Changelog</a>}
            <a href={projectHref(project)} target="_blank" rel="noopener" className="dash-btn-quiet">Auf der Website ansehen</a>
          </>
        }
      />
      {neu && <Notice>Projekt angelegt. Es ist noch versteckt, bis du das Häkchen entfernst.</Notice>}
      {zurueckgesetzt && <Notice>Zurückgesetzt auf den Stand im Code.</Notice>}

      {canEdit && (
        <div id="inhalt-projekt" className="scroll-mt-20">
          {project.landing && (
            <p className="mb-8 max-w-[44rem] text-muted">
              {project.title} hat eine eigene Landing Page ({project.landing}). Die Texte hier gelten für Kacheln,
              Übersicht und Teamprofile. Die Landing Page selbst ist im Code gestaltet.
            </p>
          )}
          <ProjectForm
            project={project}
            hidden={hidden.has(slug)}
            action={saveProject}
            isCustom={isCustom}
            statuses={[...STATUS_ORDER]}
            pillars={[...PILLARS]}
          />
          {editedAt.has(slug) && !isCustom && (
            <form action={resetProject} className="mt-4">
              <input type="hidden" name="slug" value={slug} />
              <SubmitButton
                confirm="Alle Änderungen aus dem Dashboard verwerfen? Das lässt sich nicht rückgängig machen."
                busy="Setzt zurück…"
                className="min-h-10 text-left text-sm text-muted underline-offset-4 transition-colors hover:text-danger hover:underline active:opacity-70"
              >
                Alle Änderungen aus dem Dashboard verwerfen und auf den Stand im Code zurücksetzen
              </SubmitButton>
            </form>
          )}
        </div>
      )}

      <section id="changelog" className={`scroll-mt-20 border-t border-line pt-10 ${canEdit ? "mt-14" : ""}`} aria-labelledby="cl-title">
        <h2 id="cl-title" className="font-display text-xl font-bold tracking-[-0.02em]">Changelog</h2>
        <p className="mt-1 max-w-[44rem] text-muted">
          Erscheint auf der Projektseite und auf dem Profil der Person, die den Eintrag schreibt.
          {slug === "all-the-clients" && " Versionen von Modrinth kommen automatisch dazu."}
        </p>
        <div className="mt-4">
          {error ? (
            <Problem title="Changelog konnte nicht geladen werden">
              Falls die Tabelle noch fehlt: <code>supabase/2026-10-projects.sql</code> einmal im Supabase SQL-Editor ausführen.
            </Problem>
          ) : (
            <UpdateEditor slug={slug} entries={entries} nowLocal={isoToZurichLocal(new Date().toISOString())} />
          )}
        </div>
      </section>
    </>
  );
}
