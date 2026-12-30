import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import ArticlePage from "@/components/news/ArticlePage";
import { COMPANY } from "@/data/company";
import { excerpt, newsHref, plainText } from "@/data/news-article";
import { getPublishedNews, getPublishedPost } from "@/lib/news";
import { projectCards } from "@/lib/news-cards";
import { getProjects } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";

export const revalidate = 60;
// Artikel entstehen beim ersten Aufruf und werden dann zwischengespeichert
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };

// Am Ende der Adresse steht der Anfang der Kennung. Der Titel davor darf sich ändern.
const load = cache((slug: string) => getPublishedPost(/([0-9a-f]{8})$/.exec(slug)?.[1] ?? ""));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await load((await params).slug);
  if (!post) return { title: "News" };
  const title = plainText(post.title);
  const description = excerpt(post, 155);
  const cover = post.article?.cover || post.imageUrl;
  return {
    title,
    description,
    alternates: { canonical: newsHref(post) },
    openGraph: {
      type: "article",
      title,
      description,
      url: newsHref(post),
      publishedTime: post.publishedAt,
      images: [cover ?? "/og/aracle.jpg"],
    },
  };
}

export default async function NewsArticlePage({ params }: Props) {
  const { slug } = await params;
  const post = await load(slug);
  if (!post) notFound();
  if (`/news/${slug}` !== newsHref(post)) permanentRedirect(newsHref(post));

  const [all, projects] = await Promise.all([getPublishedNews(12), getProjects()]);
  const others = all.filter((p) => p.id !== post.id);
  // Zuerst dasselbe Thema, dann das Neuste
  const more = [...others.filter((p) => p.topic === post.topic), ...others.filter((p) => p.topic !== post.topic)].slice(0, 3);
  const cover = post.article?.cover || post.imageUrl;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: plainText(post.title),
    description: excerpt(post, 155),
    datePublished: post.publishedAt,
    mainEntityOfPage: `${SITE_URL}${newsHref(post)}`,
    ...(cover && { image: new URL(cover, SITE_URL).href }),
    ...(post.author && { author: { "@type": "Person", name: post.author.name, url: `${SITE_URL}/team/${post.author.slug}` } }),
    publisher: { "@type": "Organization", name: COMPANY.brand, url: SITE_URL },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ArticlePage post={post} more={more} projects={projectCards(projects)} />
    </>
  );
}
