import NewsFeed from "@/components/news/NewsFeed";
import { getPublishedNews } from "@/lib/news";

export const revalidate = 60;

export const metadata = {
  alternates: { canonical: "/news" },
  title: "News",
  description: "Neuigkeiten, Updates und Geschichten aus allen Aracle-Projekten.",
};

export default async function NewsPage() {
  const posts = await getPublishedNews();
  return (
    <div className="wrap pb-[var(--section)] pt-24 md:pt-28">
      <header className="grid gap-x-8 gap-y-5 pb-8 md:grid-cols-12 md:items-end md:pb-10">
        <h1 className="mega md:col-span-7" data-split="load">What&rsquo;s new.</h1>
        <p className="lead max-w-[36ch] text-ink/85 md:col-span-5" data-rise style={{ ["--i" as string]: 2 }}>
          Was bei uns gerade läuft: Updates, neue Videos und Geschichten aus allen Projekten.
        </p>
      </header>
      <NewsFeed posts={posts} />
    </div>
  );
}
