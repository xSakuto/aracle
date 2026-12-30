import Contours from "@/components/alpine/Contours";
import NoProfile from "@/components/dashboard/NoProfile";
import ProfileForm from "@/components/dashboard/ProfileForm";
import { Notice, PageHead } from "@/components/dashboard/ui/Page";
import SocialIcon from "@/components/SocialIcon";
import { profileTiles } from "@/components/team/profileTiles";
import { loadAllProjects } from "@/lib/dashboard/data";
import { getActivity } from "@/lib/profile";
import { requireMember } from "@/lib/session";
import { linkDiscord, saveOwnProfile, unlinkDiscord } from "../actions";
import { HEAD } from "./head";

const discordErrors: Record<string, string> = {
  "discord-link": "Discord-Verknüpfung hat nicht geklappt. Versuch es nochmal.",
  "discord-manual":
    "Verknüpfen ist in Supabase noch nicht aktiviert (Authentication → Settings → \"Allow manual linking\").",
  "discord-unlink": "Trennen hat nicht geklappt. Versuch es nochmal.",
};

export const metadata = { title: HEAD.title };

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ fehler?: string }> }) {
  // Projekte sind öffentlich und dürfen parallel zur Anmeldeprüfung laden
  const [{ user, me }, { projects }, { fehler }] = await Promise.all([requireMember(), loadAllProjects(), searchParams]);
  if (!me) return <NoProfile email={user.email} />;
  const discord = user.identities?.find((i) => i.provider === "discord");

  const { activity, ...counts } = await getActivity(me.id, projects);

  return (
    <>
      <PageHead
        {...HEAD}
        action={me.visible && <a href={`/team/${me.slug}`} target="_blank" rel="noopener" className="dash-btn-quiet">Auf der Website ansehen</a>}
      />
      {fehler && discordErrors[fehler] && <Notice tone="error">{discordErrors[fehler]}</Notice>}

      {/* Eigenes Formular: der Knopf dazu steht unter «Accounts» im Profilformular */}
      <form id="discord-login" action={discord ? unlinkDiscord : linkDiscord} />
      <ProfileForm
        profile={me}
        action={saveOwnProfile}
        projects={projects.map((p) => ({ slug: p.slug, title: p.title }))}
        tiles={profileTiles(projects.filter((p) => me.projects.some((x) => x.slug === p.slug)))}
        lines={<Contours label={false} />}
        activity={activity}
        counts={counts}
        startTab={fehler ? "accounts" : undefined}
        discord={
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <SocialIcon type="discord" className="h-6 w-6 shrink-0 text-[#7983f5]" />
              <p className="max-w-[30rem] text-sm text-muted">
                {discord
                  ? `Verknüpft${me.discord_username ? ` als ${me.discord_username}` : ""}. Du kannst dich auch mit Discord einloggen.`
                  : "Verknüpfe dein Konto. Danach kannst du dich auch direkt mit Discord einloggen, und dein Profil bekommt das Abzeichen dazu."}
              </p>
            </div>
            <button type="submit" form="discord-login" className="dash-btn-quiet">{discord ? "Trennen" : "Verknüpfen"}</button>
          </div>
        }
      />
    </>
  );
}
