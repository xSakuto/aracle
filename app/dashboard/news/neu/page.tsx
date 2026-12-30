import NewsForm from "@/components/dashboard/NewsForm";
import { PageHead } from "@/components/dashboard/ui/Page";
import { defaultSignature } from "@/data/news";
import { EMPTY_ARTICLE } from "@/data/news-article";
import { getDiscordEmojis } from "@/lib/discord-emojis";
import { projectCards } from "@/lib/news-cards";
import { getProjects } from "@/lib/projects";
import { requirePermission } from "@/lib/session";
import { isoToZurichLocal } from "@/lib/zurich-time";
import { saveNews } from "../actions";
import { topicArts } from "../arts";

export const metadata = { title: "News schreiben" };

export default async function NewNewsPage() {
  const { supabase, me } = await requirePermission("news");
  const [emojis, projects] = await Promise.all([getDiscordEmojis(supabase), getProjects()]);
  const signature = defaultSignature(me.slug, me.name, me.is_lead);
  return (
    <>
      <PageHead title="News schreiben" back={{ href: "/dashboard/news", label: "News" }} />
      <NewsForm
        action={saveNews}
        emojis={emojis}
        defaultSignature={signature}
        canEditSignature={me.is_lead}
        projects={projectCards(projects)}
        author={{ name: me.name, slug: me.slug }}
        arts={topicArts()}
        post={{
          id: "",
          topic: "aracle",
          template: "update",
          title: "",
          body: "",
          signature,
          useEmbed: false,
          imageUrl: "",
          published: false,
          publishLocal: isoToZurichLocal(new Date().toISOString()),
          article: EMPTY_ARTICLE,
        }}
      />
    </>
  );
}
