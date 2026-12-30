import "@/components/home/home.css";
import Stage, { type StageArea } from "@/components/home/Stage";
import WorkRail from "@/components/home/WorkRail";
import WorkFan from "@/components/home/WorkFan";
import TeamDeck from "@/components/home/TeamDeck";
import Figures from "@/components/home/Figures";
import Outro from "@/components/home/Outro";
import { projectHref, type Pillar } from "@/data/projects";
import { getChannelStats } from "@/lib/channels";
import { fetchGameServers } from "@/lib/gameservers";
import { getProjects } from "@/lib/projects";
import { formatStat, getProjectStats } from "@/lib/stats";
import { getTeam } from "@/lib/team";

// Reihenfolge der Hauptprojekte: was gerade am meisten läuft, steht vorne.
const LEAD = ["beer-game", "highside", "aracle-cloud-hosting", "swizzly"];

// Was Aracle ist: vier Bereiche, je ein Bild aus einem eigenen Projekt.
const AREAS: (Omit<StageArea, "items" | "figure"> & { pillar: Pillar })[] = [
  {
    id: "marken", pillar: "Marken & Produkte", tab: "Marken",
    title: "Eigene Marken.",
    text: "Kleidung, Apps und Spiele, vom ersten Logo bis zum fertigen Produkt.",
    image: "/images/milvia/forest.webp", caption: "Milvia, unsere App für RS und WK",
  },
  {
    id: "content", pillar: "Kanäle", tab: "Content",
    title: "Videos, die laufen.",
    text: "Nintendo auf Sakuto, Motorrad auf Swizzly. Selbst gefilmt und selbst geschnitten.",
    image: "/images/swizzly/moto-sunset.webp", position: "50% 43%", caption: "Swizzly, unterwegs im Abendlicht",
  },
  {
    id: "community", pillar: "Communitys & Server", tab: "Community",
    title: "Orte zum Treffen.",
    text: "Communitys auf Discord und eigene Welten in Minecraft.",
    image: "/images/smp/smp-world.webp", caption: "AracleSMP, unser Minecraft-Netzwerk",
  },
  {
    id: "cloud", pillar: "Cloud & Hosting", tab: "Cloud",
    title: "Eigene Server.",
    text: "Alles läuft auf Hardware im Glarnerland, die wir selbst aufgebaut haben.",
    image: "/images/cloud/server-rack.webp", caption: "Aracle Cloud",
  },
];

const rank = (slug: string) => (LEAD.includes(slug) ? LEAD.indexOf(slug) : LEAD.length);

// Startseite unterhalb des Einstiegs.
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
    ...(running > 1 && { "Cloud & Hosting": `${running} Game-Server online` }),
  };

  const areas = AREAS.map(({ pillar, ...a }) => {
    const items = projects
      .filter((p) => p.pillar === pillar && (p.status === "Aktiv" || p.status === "In Entwicklung"))
      .map((p) => ({ title: p.title, href: projectHref(p) }));
    return { ...a, items, figure: figures[pillar] ?? `${items.length} ${items.length === 1 ? "Projekt" : "Projekte"}` };
  });

  return (
    <>
      <Stage areas={areas} />
      <WorkRail items={projects.filter((p) => p.featured).sort((a, b) => rank(a.slug) - rank(b.slug))} />
      <WorkFan items={projects.filter((p) => !p.featured)} total={projects.length} />
      <TeamDeck members={team} />
      <Figures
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
