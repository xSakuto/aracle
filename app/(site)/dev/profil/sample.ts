import type { ProfileData } from "@/components/team/MemberProfile";
import { cleanPage } from "@/data/profile-page";

const COVER = "/images/hero/kloentalersee-1280.webp";
const ABOUT = `## Woran ich arbeite
Das ist ein erfundener Text für die Vorschau. Er zeigt, wie **fetter Text**, *kursiver Text* und ein [Link](https://aracle.ch) aussehen.

- Erster Punkt
- Zweiter Punkt mit etwas mehr Text

> Auch ein eingerücktes Zitat geht.`;

// Erfundene Person, nur für die lokale Vorschau
export const sampleMember = (projects: { slug: string; title: string }[], variant = 1): ProfileData => ({
  name: "Mia Muster",
  role: "Video & Schnitt",
  bio: "Schneidet Beispielvideos und kümmert sich um alles, was sich bewegt.",
  quote: "Ein Beispielzitat, das auch zwei Zeilen lang sein darf.",
  accent: variant === 2 ? "#e5634d" : "#5aa9e6",
  lead: variant === 2,
  socials: [
    { type: "youtube", url: "https://youtube.com/@beispiel" },
    { type: "instagram", url: "https://instagram.com/beispiel" },
    { type: "website", url: "https://beispiel.ch" },
  ],
  contactEmail: "mia@beispiel.ch",
  location: "Glarus",
  memberSince: "2021-03-01",
  discord: "miamuster",
  projects: projects.slice(0, 5).map((p, i) => ({ ...p, role: i % 2 ? "Schnitt" : "" })),
  news: 2,
  updates: 1,
  activity: [
    { id: "1", date: "2026-12-20T12:00:00Z", title: "Beispiel: Neues Video", label: "News, Aracle", color: "#f3f1ec", href: "/dev/news?artikel=1" },
    { id: "2", date: "2026-12-10T12:00:00Z", title: "Beispiel: Kleine Änderungen 1.2", label: "Änderung, Beispiel", href: null },
    { id: "3", date: "2026-11-02T12:00:00Z", title: "Beispiel: Rückblick", label: "News, Swizzly", color: "#5aa9e6", href: "/dev/news?artikel=2" },
  ],
  page: cleanPage(
    variant === 3
      ? {}
      : {
          title: "Nachtschicht am Schnittpult",
          status: "Schneidet gerade ein Beispielvideo",
          about: ABOUT,
          signature: "Mia, meistens nach Mitternacht erreichbar.",
          cover: COVER,
          y: 60,
          design: variant === 2 ? { kopf: "bild", grund: "firn", foto: "quadrat", look: "farbe", schrift: "helvetica" } : { kopf: "bild", grund: "ton", foto: "rund" },
          an: { discord: true },
          facts: [{ k: "Lieblingsspiel", v: "Beispielspiel" }, { k: "Kaffee", v: "Schwarz" }],
          tags: ["Schnitt", "Farbkorrektur", "Berge", "Synthesizer"],
          accounts: [{ type: "Steam", name: "miamuster", url: "https://steamcommunity.com/id/beispiel" }, { type: "Minecraft", name: "MiaBaut", url: "" }],
          pins: projects.slice(0, 2).map((p) => p.slug),
        },
  ),
});
