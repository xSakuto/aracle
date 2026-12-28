import Pillars from "@/components/home/Pillars";
import BrandRun from "@/components/home/BrandRun";
import WorkGrid from "@/components/home/WorkGrid";
import TeamDeck from "@/components/home/TeamDeck";
import Numbers from "@/components/home/Numbers";
import Outro from "@/components/home/Outro";
import type { Pillar } from "@/data/projects";
import { getChannelStats } from "@/lib/channels";
import { fetchGameServers } from "@/lib/gameservers";
import { getProjects } from "@/lib/projects";
import { formatStat, getProjectStats } from "@/lib/stats";
import { getTeam } from "@/lib/team";

// Startseite unterhalb des Heros, geteilt zwischen Startseite und Hero-Vorschauen.
export default async function HomeBody() {
  const [team, projects, sakuto, swizzly, zelda, servers] = await Promise.all([
    getTeam(),
    getProjects(),
    getChannelStats("sakuto"),
    getChannelStats("swizzly"),
    getProjectStats("zelda-de-server"),
    fetchGameServers({ next: { revalidate: 60 } }),
  ]);
  const views = sakuto.views + swizzly.views;
  const followers = sakuto.followers + swizzly.followers;
  const members = zelda.find((s) => s.label === "Mitglieder");
  // "netzwerk" ist die Lobby, kein eigener Spielserver
  const running = Object.values(servers ?? {}).filter((s) => s.id !== "netzwerk" && s.state === "online").length;

  const figures: Partial<Record<Pillar, string>> = {
    "Kanäle": `${formatStat(views)} Aufrufe`,
    ...(members && { "Communitys & Server": `${formatStat(members.value)} Mitglieder auf Zelda DE` }),
    ...(running > 1 && { "Cloud & Hosting": `${running} Game-Server gerade online` }),
  };

  return (
    <>
      <Pillars projects={projects} figures={figures} />
      <BrandRun items={projects.filter((p) => p.featured)} total={projects.length} />
      <WorkGrid items={projects.filter((p) => !p.featured)} total={projects.length} />
      <TeamDeck members={team} />
      <Numbers
        facts={[
          { value: views, label: "Aufrufe auf Sakuto und Swizzly" },
          { value: followers, label: "Abonnenten und Follower" },
          { value: projects.length, label: "Marken und Projekte seit 2017" },
          { value: team.length, label: "Leute im Team" },
        ]}
      />
      <Outro />
    </>
  );
}
