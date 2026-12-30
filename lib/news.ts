import { asTemplate, type NewsPost } from "@/data/news";
import { cleanArticle } from "@/data/news-article";
import { supabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/server";

// Der Autor kommt über author_id aus dem Teamprofil (öffentlich lesbar: Name und Slug).
export const NEWS_COLUMNS =
  "id, topic, template, title, body, signature, use_embed, image_url, published, publish_at, created_at, author:profiles(name, slug)";

// Mit Artikel. Die Spalte kommt mit supabase/2026-12-news-artikel.sql dazu, bis dahin geht es ohne.
const FULL_COLUMNS = `${NEWS_COLUMNS}, article`;
type DbError = { code?: string; message?: string } | null;
export const articleMissing = (e: DbError) =>
  Boolean(e && (e.code === "42703" || e.code === "PGRST204") && /article/.test(e.message ?? ""));

export async function withArticle<T extends { error: DbError }>(run: (columns: string) => PromiseLike<T>): Promise<T> {
  const res = await run(FULL_COLUMNS);
  return articleMissing(res.error) ? run(NEWS_COLUMNS) : res;
}

export type NewsRow = {
  id: string;
  topic: string;
  template: string;
  title: string;
  body: string;
  signature: string | null;
  use_embed: boolean;
  image_url: string | null;
  published: boolean;
  publish_at: string;
  created_at: string;
  author: { name: string; slug: string } | null;
  article?: unknown;
};

export function rowToPost(r: NewsRow): NewsPost {
  return {
    id: r.id,
    topic: r.topic,
    template: asTemplate(r.template),
    title: r.title,
    body: r.body,
    signature: r.signature ?? "",
    useEmbed: r.use_embed,
    imageUrl: r.image_url,
    author: r.author ?? null,
    publishedAt: r.publish_at,
    article: r.article ? cleanArticle(r.article) : null,
  };
}

// Öffentliche News, neueste zuerst. Ohne Datenbank oder Tabelle bleibt die Liste leer.
export async function getPublishedNews(limit = 50): Promise<NewsPost[]> {
  if (!supabaseConfigured) return [];
  try {
    const { data, error } = await withArticle((columns) =>
      createPublicClient()
        .from("news_posts")
        .select(columns)
        .eq("published", true)
        .lte("publish_at", new Date().toISOString())
        .order("publish_at", { ascending: false })
        .limit(limit),
    );
    if (error) throw error;
    return (data as unknown as NewsRow[]).map(rowToPost);
  } catch (err) {
    console.error("News aus Supabase nicht ladbar:", err);
    return [];
  }
}

/** Ein veröffentlichter Beitrag über die ersten acht Zeichen seiner Kennung, wie sie in der Adresse stehen. */
export async function getPublishedPost(short: string): Promise<NewsPost | null> {
  if (!supabaseConfigured || !/^[0-9a-f]{8}$/.test(short)) return null;
  const { data, error } = await withArticle((columns) =>
    createPublicClient()
      .from("news_posts")
      .select(columns)
      .eq("published", true)
      .gte("id", `${short}-0000-0000-0000-000000000000`)
      .lte("id", `${short}-ffff-ffff-ffff-ffffffffffff`)
      .lte("publish_at", new Date().toISOString())
      .limit(1),
  );
  // Ein Ausfall der Datenbank soll nicht als "gibt es nicht" zwischengespeichert werden
  if (error) throw new Error(`News nicht ladbar: ${error.message}`);
  const row = (data as unknown as NewsRow[])[0];
  return row ? rowToPost(row) : null;
}

// News einer Person, für ihr Profil. Gleiche Regeln wie oben, nur gefiltert.
export async function getNewsByAuthor(profileId: string, limit = 20): Promise<NewsPost[]> {
  if (!supabaseConfigured) return [];
  try {
    const { data, error } = await createPublicClient()
      .from("news_posts")
      .select(NEWS_COLUMNS)
      .eq("published", true)
      .eq("author_id", profileId)
      .lte("publish_at", new Date().toISOString())
      .order("publish_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data as unknown as NewsRow[]).map(rowToPost);
  } catch (err) {
    console.warn("News der Person nicht ladbar:", (err as Error).message ?? err);
    return [];
  }
}
