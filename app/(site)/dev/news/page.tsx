import { notFound } from "next/navigation";
import ArticlePage from "@/components/news/ArticlePage";
import NewsFeed from "@/components/news/NewsFeed";
import { projectCards } from "@/lib/news-cards";
import { getProjects } from "@/lib/projects";
import { samplePosts } from "./sample";

// Vorschau der News mit erfundenen Beiträgen, nur lokal: /dev/news und /dev/news?artikel=1 bis 5
export const dynamic = "force-dynamic";
export const metadata = { title: "Vorschau News", robots: { index: false, follow: false } };

export default async function NewsPreview({ searchParams }: { searchParams: Promise<{ artikel?: string; nur?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { artikel, nur } = await searchParams;
  const posts = samplePosts(Date.now());
  const post = posts[Number(artikel) - 1];
  if (post) return <ArticlePage post={post} more={posts.filter((p) => p !== post).slice(0, 3)} projects={projectCards(await getProjects())} />;
  return (
    <div className="wrap pb-[var(--section)] pt-28">
      <h1 className="mega mb-10">What&rsquo;s new.</h1>
      <NewsFeed posts={nur ? posts.slice(0, Number(nur)) : posts} />
    </div>
  );
}
