import NewsList, { type NewsListRow } from "@/components/dashboard/NewsList";
import { Empty, Notice, PageHead, Problem } from "@/components/dashboard/ui/Page";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { requirePermission } from "@/lib/session";
import { HEAD } from "./head";

export const metadata = { title: HEAD.title };

// Ohne den Text der Beiträge: die Liste zeigt ihn nicht, er macht die Antwort nur gross.
const LIST_COLUMNS = "id, topic, template, title, published, publish_at, author:profiles(name)";
type Row = { id: string; topic: string; template: string; title: string; published: boolean; publish_at: string; author: { name: string } | null };

export default async function NewsAdminPage({ searchParams }: { searchParams: Promise<{ geloescht?: string }> }) {
  const [{ supabase }, { geloescht }] = await Promise.all([requirePermission("news"), searchParams]);
  const { data, error } = await supabase
    .from("news_posts")
    .select(LIST_COLUMNS)
    .order("publish_at", { ascending: false })
    .limit(200);
  const now = Date.now();
  const rows = ((data ?? []) as unknown as Row[]).map(
    (r): NewsListRow => ({
      id: r.id,
      title: r.title,
      topic: r.topic,
      template: r.template,
      state: !r.published ? "entwurf" : Date.parse(r.publish_at) > now ? "geplant" : "live",
      at: r.publish_at,
      author: r.author?.name ?? null,
    }),
  );
  const missing = error && (error.code === "42P01" || error.code === "PGRST205" || /news_posts/.test(error.message));
  const write = <WaitLink href="/dashboard/news/neu" className="dash-btn">News schreiben</WaitLink>;

  return (
    <>
      <PageHead {...HEAD} action={write} />
      {geloescht && <Notice>Beitrag gelöscht.</Notice>}
      {missing ? (
        <Problem title="Datenbank noch nicht vorbereitet">
          Führ <code>supabase/2026-10-news.sql</code> einmal im Supabase SQL-Editor aus, dann geht es hier los.
        </Problem>
      ) : error ? (
        <Problem title="News konnten nicht geladen werden">{error.message}</Problem>
      ) : rows.length === 0 ? (
        <Empty title="Noch keine News">Mit «News schreiben» legst du den ersten Beitrag an. Er bleibt ein Entwurf, bis du ihn veröffentlichst.</Empty>
      ) : (
        <NewsList rows={rows} />
      )}
    </>
  );
}
