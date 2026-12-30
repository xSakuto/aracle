import { notFound } from "next/navigation";
import NewsForm from "@/components/dashboard/NewsForm";
import { Notice, PageHead } from "@/components/dashboard/ui/Page";
import SubmitButton from "@/components/dashboard/ui/SubmitButton";
import { defaultSignature } from "@/data/news";
import { getDiscordEmojis } from "@/lib/discord-emojis";
import { EMPTY_ARTICLE, newsHref } from "@/data/news-article";
import { rowToPost, withArticle, type NewsRow } from "@/lib/news";
import { projectCards } from "@/lib/news-cards";
import { getProjects } from "@/lib/projects";
import { requirePermission } from "@/lib/session";
import { isoToZurichLocal } from "@/lib/zurich-time";
import { topicArts } from "../arts";
import { deleteNews, saveNews } from "../actions";

export const metadata = { title: "News bearbeiten" };

export default async function EditNewsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ neu?: string }>;
}) {
  const [{ supabase, me }, { id }, { neu }] = await Promise.all([requirePermission("news"), params, searchParams]);
  const [{ data }, projects, emojis] = await Promise.all([
    withArticle((columns) => supabase.from("news_posts").select(columns).eq("id", id).maybeSingle()),
    getProjects(),
    getDiscordEmojis(supabase),
  ]);
  if (!data) notFound();
  const row = data as unknown as NewsRow;
  const post = rowToPost(row);
  const live = row.published && Date.parse(row.publish_at) <= Date.now();

  return (
    <>
      <PageHead
        title="News bearbeiten"
        help="Änderungen nach dem Veröffentlichen aktualisieren die Webseite. Bereits gepostete Discord-Nachrichten bleiben unverändert."
        back={{ href: "/dashboard/news", label: "News" }}
        action={live && <a href={newsHref(post)} target="_blank" rel="noopener" className="dash-btn-quiet">Auf der Website ansehen</a>}
      />
      {neu && (
        <Notice>
          {row.published ? "Angelegt und zur Veröffentlichung freigegeben." : "Angelegt. Bleibt ein Entwurf, bis du die News veröffentlichst."}
        </Notice>
      )}

      <NewsForm
        action={saveNews}
        emojis={emojis}
        defaultSignature={defaultSignature(me.slug, me.name, me.is_lead)}
        canEditSignature={me.is_lead}
        projects={projectCards(projects)}
        author={post.author}
        arts={topicArts()}
        post={{
          id: row.id,
          topic: post.topic,
          template: post.template,
          title: post.title,
          body: post.body,
          signature: post.signature,
          useEmbed: post.useEmbed,
          imageUrl: post.imageUrl ?? "",
          published: row.published,
          publishLocal: isoToZurichLocal(row.publish_at),
          article: post.article ?? EMPTY_ARTICLE,
        }}
      />

      <details className="mt-8">
        <summary className="w-fit cursor-pointer text-danger underline-offset-4 hover:underline active:opacity-70">Beitrag löschen</summary>
        <form action={deleteNews} className="mt-4 flex flex-wrap items-center gap-4">
          <input type="hidden" name="id" value={row.id} />
          <p className="dash-help">Das lässt sich nicht rückgängig machen. Bereits gepostete Discord-Nachrichten bleiben bestehen.</p>
          <SubmitButton busy="Löscht…" className="dash-btn dash-btn-danger">Ja, endgültig löschen</SubmitButton>
        </form>
      </details>
    </>
  );
}
