import "@/components/news/article.css";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import Markdown, { Inline } from "@/components/news/Markdown";
import { Compare, Video } from "@/components/news/Media";
import { templateOf, topicOf, type NewsPost } from "@/data/news";
import { articleColors, EMPTY_ARTICLE, isFilled, newBlock, readingMinutes, type Block, type Values } from "@/data/news-article";

const date = new Intl.DateTimeFormat("de-CH", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Zurich" });
export const newsDate = (iso: string) => date.format(new Date(iso));

export type ProjectCard = { title: string; text: string; href: string; cover?: string };
export type ProjectCards = Record<string, ProjectCard>;

/**
 * Ein ganzer News-Artikel. Alle Grössen hängen an der Breite des Artikels selbst,
 * darum stimmt auch die schmale Vorschau im Editor.
 */
export default function Article({ post, projects = {}, art }: {
  post: Pick<NewsPost, "title" | "topic" | "template" | "body" | "signature" | "imageUrl" | "author" | "publishedAt" | "article">;
  projects?: ProjectCards;
  /** Gezeichneter Berg, wenn kein Titelbild da ist */
  art?: ReactNode;
}) {
  const a = post.article ?? EMPTY_ARTICLE;
  const topic = topicOf(post.topic);
  const d = a.design;
  const cover = a.cover || post.imageUrl || "";
  const blocks = a.blocks.filter(isFilled);
  const body = blocks.length || !post.body.trim() ? blocks : [{ ...newBlock("text", { text: post.body }), id: "text" }];

  const picture =
    d.kopf === "text" ? null : cover ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={cover} alt={a.coverAlt} fetchPriority="high" style={{ objectPosition: `${a.x}% ${a.y}%` }} />
    ) : (
      art ?? null
    );

  return (
    <article
      className="art"
      data-kopf={picture ? d.kopf : "text"}
      data-schrift={d.schrift}
      data-groesse={d.groesse}
      data-lage={d.lage}
      style={articleColors(post.topic, a) as CSSProperties}
    >
      <header className="art-head">
        <div className="art-title">
          <p className="art-meta">
            <span className="flex items-center gap-2 text-ink">
              <span aria-hidden className="h-2 w-2 rounded-full bg-aqua" />
              {topic.label}
            </span>
            <span>{templateOf(post.template).label}</span>
            <time dateTime={post.publishedAt} className="nums">{newsDate(post.publishedAt)}</time>
            {a.an.lesezeit && <span className="nums">{readingMinutes(post)} Min. Lesezeit</span>}
          </p>
          <h1><Inline text={post.title || "Titel"} /></h1>
          {a.lead && <p className="art-lead"><Inline text={a.lead} /></p>}
          {a.an.autor && post.author && (
            <p className="art-by">
              Von <Link href={`/team/${post.author.slug}`} className="link-under">{post.author.name}</Link>
            </p>
          )}
        </div>
        {picture && (
          <div className="art-cover" data-format={d.format} data-look={cover ? d.look : "original"} data-art={cover ? undefined : ""}>
            {picture}
          </div>
        )}
      </header>

      <div className="art-body" data-initiale={a.an.initiale || undefined}>
        {body.map((b) => (
          <section key={b.id} className="art-block" data-kind={b.kind} data-w={b.v.width} data-tone={b.v.tone}>
            <BlockView b={b} projects={projects} />
          </section>
        ))}
        {a.an.signatur && post.signature && (
          <p className="art-block art-sign" data-w="text">
            Cheers,
            <br />
            <strong className="font-medium"><Inline text={post.signature} /></strong>
          </p>
        )}
      </div>
    </article>
  );
}

function Picture({ v, format = "frei" }: { v: Values; format?: string }) {
  if (!v.url) return null;
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={v.url} alt={v.alt} loading="lazy" decoding="async" className="art-img" data-format={format} />
      {v.caption && <figcaption><Inline text={v.caption} /></figcaption>}
    </figure>
  );
}

const TAG: Record<string, string> = { Neu: "voll", Verbessert: "rand", Behoben: "rand", Entfernt: "leise" };
const NOTE: Record<string, string> = { info: "Info", wichtig: "Wichtig", fertig: "Erledigt" };
const RIDGE = "M0 46 60 38 118 43 176 27 232 34 292 12 318 20 352 5 398 24 446 18 512 36 570 30 640 42 720 35 800 45";

function BlockView({ b, projects }: { b: Block; projects: ProjectCards }) {
  const { v } = b;
  switch (b.kind) {
    case "text":
      return <div className="art-text" data-spalten={v.spalten}><Markdown text={v.text} variant="article" /></div>;
    case "bild":
      return <Picture v={v} format={v.format} />;
    case "galerie":
      return (
        <div className="art-gallery" data-layout={v.layout} tabIndex={v.layout === "reihe" ? 0 : undefined} role="group" aria-label="Galerie">
          {b.items.filter((i) => i.url).map((i, n) => <Picture key={n} v={i} />)}
        </div>
      );
    case "bildtext":
      return (
        <div className="art-split" data-seite={v.seite}>
          <Picture v={v} />
          <div className="art-text"><Markdown text={v.text} variant="article" /></div>
        </div>
      );
    case "vergleich":
      return <Compare a={v.a} b={v.b} textA={v.textA} textB={v.textB} />;
    case "video":
      return <Video url={v.url} title={v.titel} poster={v.poster} />;
    case "zitat":
      return (
        <figure className="art-quote">
          <blockquote><Markdown text={v.text} variant="article" /></blockquote>
          {v.name && <figcaption>{v.name}</figcaption>}
        </figure>
      );
    case "hinweis":
      return (
        <div className="art-note" data-art={v.art} role="note">
          <p className="art-note-title"><Inline text={v.titel || NOTE[v.art]} /></p>
          {v.text && <div className="art-text"><Markdown text={v.text} variant="article" /></div>}
        </div>
      );
    case "zahlen":
      return (
        <dl className="art-stats">
          {b.items.filter((i) => i.wert).map((i, n) => (
            <div key={n}>
              <dt>{i.text}</dt>
              <dd className="nums">{i.wert}</dd>
            </div>
          ))}
        </dl>
      );
    case "changelog":
      return (
        <>
          {v.titel && <h2 className="art-h">{v.titel}</h2>}
          <ul className="art-log">
            {b.items.filter((i) => i.text).map((i, n) => (
              <li key={n}>
                <span className="art-tag" data-tag={TAG[i.art]}>{i.art}</span>
                <span className="min-w-0"><Inline text={i.text} /></span>
              </li>
            ))}
          </ul>
        </>
      );
    case "schritte":
      return (
        <ol className="art-steps">
          {b.items.filter((i) => i.titel || i.text).map((i, n) => (
            <li key={n}>
              <span aria-hidden className="art-num nums">{n + 1}</span>
              <div className="min-w-0">
                {i.titel && <h3><Inline text={i.titel} /></h3>}
                {i.text && <div className="art-text"><Markdown text={i.text} variant="article" /></div>}
              </div>
            </li>
          ))}
        </ol>
      );
    case "fragen":
      return (
        <div className="art-faq">
          {b.items.filter((i) => i.titel).map((i, n) => (
            <details key={n}>
              <summary><span><Inline text={i.titel} /></span><span aria-hidden className="art-plus">+</span></summary>
              <div className="art-text"><Markdown text={i.text} variant="article" /></div>
            </details>
          ))}
        </div>
      );
    case "links":
      return (
        <p className="art-links" data-lage={v.lage}>
          {b.items.filter((i) => i.text && i.url).map((i, n) => {
            const cls = i.art === "leise" ? "btn-quiet" : "btn";
            return i.url.startsWith("/") ? (
              <Link key={n} href={i.url} className={cls}>{i.text}</Link>
            ) : (
              <a key={n} href={i.url} target="_blank" rel="noopener noreferrer" className={cls}>{i.text}</a>
            );
          })}
        </p>
      );
    case "projekt": {
      const p = projects[v.slug];
      if (!p) return null;
      return (
        <Link href={p.href} className="art-project">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {p.cover && <img src={p.cover} alt="" loading="lazy" />}
          <span className="min-w-0">
            <span className="art-project-title">{p.title}</span>
            <span className="mt-2 block text-ink/80">{p.text}</span>
            <span className="link-under mt-4 inline-block">Zum Projekt</span>
          </span>
        </Link>
      );
    }
    case "code":
      return (
        <figure className="art-code">
          {v.titel && <figcaption>{v.titel}</figcaption>}
          <pre tabIndex={0}>{v.text}</pre>
        </figure>
      );
    case "trenner":
      if (v.art === "luft") return <div className="h-8" />;
      if (v.art === "berg")
        return (
          <svg viewBox="0 0 800 50" aria-hidden className="art-ridge" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinejoin="round">
            <path d={RIDGE} vectorEffect="non-scaling-stroke" />
          </svg>
        );
      return <hr className="border-line" />;
  }
}
