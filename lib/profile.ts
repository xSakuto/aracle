import type { Activity } from "@/components/team/MemberProfile";
import { topicOf } from "@/data/news";
import { newsHref } from "@/data/news-article";
import { projectHref, type Project } from "@/data/projects";
import { getNewsByAuthor } from "@/lib/news";
import { getUpdatesByAuthor } from "@/lib/projects";

/** Alles, was eine Person veröffentlicht hat, neustes zuerst. Für das Profil und seine Vorschau. */
export async function getActivity(profileId: string, projects: Project[]): Promise<{ activity: Activity[]; news: number; updates: number }> {
  // Ohne Datenbank ist die ID der Slug, dann gibt es auch keine News oder Einträge.
  if (!/^[0-9a-f-]{36}$/.test(profileId)) return { activity: [], news: 0, updates: 0 };
  const [news, updates] = await Promise.all([getNewsByAuthor(profileId), getUpdatesByAuthor(profileId)]);
  const activity: Activity[] = [
    ...news.map((n) => ({ id: `n${n.id}`, date: n.publishedAt, title: n.title, label: `News, ${topicOf(n.topic).label}`, color: topicOf(n.topic).accent, href: newsHref(n) })),
    ...updates.map((u) => {
      const p = projects.find((x) => x.slug === u.projectSlug);
      return {
        id: `u${u.id}`,
        date: u.publishedAt,
        title: [u.title, u.version].filter(Boolean).join(" "),
        label: p ? `Änderung, ${p.title}` : "Änderung",
        href: p ? `${projectHref(p)}#changelog` : null,
      };
    }),
  ].sort((a, b) => b.date.localeCompare(a.date));
  return { activity, news: news.length, updates: updates.length };
}
