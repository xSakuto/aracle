import Link from "next/link";
import Article, { type ProjectCards } from "@/components/news/Article";
import { CopyLink } from "@/components/news/Media";
import { FeedItem } from "@/components/news/NewsFeed";
import TopicArt from "@/components/news/TopicArt";
import type { NewsPost } from "@/data/news";

/** Artikel mit Rahmen der Webseite: Platz für die Navigation, danach Teilen und Weiterlesen. */
export default function ArticlePage({ post, more, projects }: { post: NewsPost; more: NewsPost[]; projects: ProjectCards }) {
  return (
    <div className="pt-14 md:pt-16">
      <Article post={post} projects={projects} art={<TopicArt topic={post.topic} />} />
      <div className="wrap pb-[var(--section)]">
        <div className="flex flex-wrap gap-3 border-t border-line pt-8">
          <Link href="/news" className="btn-quiet"><span aria-hidden>←</span> Alle News</Link>
          <CopyLink />
        </div>
        {more.length > 0 && (
          <section aria-labelledby="mehr" className="mt-[var(--section)]">
            <h2 id="mehr" className="head">Keep reading.</h2>
            <ol className="feed feed-even mt-8">
              {more.map((p) => <li key={p.id} className="min-w-0"><FeedItem post={p} /></li>)}
            </ol>
          </section>
        )}
      </div>
    </div>
  );
}
