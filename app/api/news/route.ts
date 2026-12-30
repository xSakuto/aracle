import { newsHref } from "@/data/news-article";
import { SITE_URL } from "@/lib/site";
import { getPublishedNews } from "@/lib/news";

// Öffentlicher Feed für den Discord-Bot. Der Artikel selbst bleibt auf der Webseite, url führt dorthin. Nur Veröffentlichtes, kurz zwischengespeichert.
export const revalidate = 60;

export async function GET() {
  const posts = await getPublishedNews(25);
  return Response.json(
    { posts: posts.map(({ article, ...p }) => ({ ...p, lead: article?.lead ?? "", url: `${SITE_URL}${newsHref(p)}` })) },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
