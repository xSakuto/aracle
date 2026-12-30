import "@/components/news/article.css";
import type { ReactNode } from "react";
import Link from "next/link";
import { newsDate } from "@/components/news/Article";
import FeedFilter from "@/components/news/FeedFilter";
import { Inline } from "@/components/news/Markdown";
import TopicArt from "@/components/news/TopicArt";
import { TOPICS, templateOf, topicOf, type NewsPost } from "@/data/news";
import { excerpt, newsHref } from "@/data/news-article";

/** Ein Beitrag als Bild mit Text darunter. Steht er zuoberst, macht ihn die Liste gross. */
export function FeedItem({ post: p, eager = false }: { post: NewsPost; eager?: boolean }) {
  const topic = topicOf(p.topic);
  const cover = p.article?.cover || p.imageUrl;
  return (
    <Link href={newsHref(p)} className="feed-item" style={{ ["--tone" as string]: topic.accent }}>
      <div className="feed-media">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            style={{ objectPosition: `${p.article?.x ?? 50}% ${p.article?.y ?? 50}%` }}
          />
        ) : (
          <div><TopicArt topic={p.topic} /></div>
        )}
      </div>
      <div className="feed-text mt-5">
        <p className="small flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
          <span className="flex items-center gap-2 text-ink">
            <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: topic.accent }} />
            {topic.label}
          </span>
          {p.template !== "update" && <span>{templateOf(p.template).label}</span>}
          <time dateTime={p.publishedAt} className="nums">{newsDate(p.publishedAt)}</time>
        </p>
        {/* Links im Titel nur als Text: die ganze Karte ist schon ein Link */}
        <h2><Inline text={p.title.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/https:\/\//g, "")} /></h2>
        <p className="mt-3 text-ink/80">{excerpt(p)}</p>
        {p.author && <p className="small mt-4 text-muted">Von {p.author.name}</p>}
      </div>
    </Link>
  );
}

export default function NewsFeed({ posts }: { posts: NewsPost[] }) {
  if (posts.length === 0) return <p className="lead text-ink/80">Hier ist es noch ruhig. Sobald es etwas zu erzählen gibt, steht es hier.</p>;
  // Angeheftetes zuerst, sonst bleibt die Reihenfolge nach Datum
  const sorted = [...posts].sort((a, b) => Number(b.article?.an.oben ?? false) - Number(a.article?.an.oben ?? false));
  const items: { id: string; topic: string; node: ReactNode }[] = sorted.map((p, i) => ({
    id: p.id,
    topic: p.topic,
    node: <FeedItem post={p} eager={i < 3} />,
  }));
  const topics = TOPICS.filter((t) => posts.some((p) => topicOf(p.topic).key === t.key)).map((t) => ({ key: t.key, label: t.label }));
  return <FeedFilter items={items} topics={topics} />;
}
