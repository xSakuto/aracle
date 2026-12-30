import { COMPANY } from "@/data/company";
// Dienste, die auf /status überwacht werden. Neue Dienste einfach hier ergänzen.
// Geprüft wird jede Minute von aussen (Supabase ruft /api/status/run auf), damit
// ein Ausfall des Heimservers auch dann auffällt, wenn dort gar nichts mehr läuft.

export type CheckKind =
  /** Seite muss mit 2xx/3xx antworten, optional mit bestimmtem Text */
  | { type: "http"; url: string; contains?: string }
  /** Discord-Bot: /api/site/health, signiert mit dem Bot-Geheimnis */
  | { type: "bot"; url: string }
  /** Minecraft-Server, über die öffentliche Abfrage von mcsrvstat.us */
  | { type: "minecraft"; host: string }
  /** Gameserver im Homelab, über games.aracle.ch (Zustand aus dem Panel, Spieler direkt vom Spiel) */
  | { type: "game"; id: string };

/** Öffentlicher Gameserver-Status, auch für den Discord-Bot. Liefert /v1/servers und /v1/servers/<id>. */
export const GAMESTATUS_URL = "https://games.aracle.ch/v1/servers";

export interface Service {
  id: string;
  name: string;
  /** Kurz, was der Dienst ist. Steht auf der Statusseite. */
  description: string;
  group: (typeof STATUS_GROUPS)[number];
  check: CheckKind;
  /** false: wird überwacht und alarmiert, aber nicht öffentlich gezeigt */
  public: boolean;
  /** Link zum Dienst auf der Statusseite */
  href?: string;
  /** Noch nicht in Betrieb: wird gezeigt, aber nicht geprüft und nicht alarmiert. Zum Start einfach entfernen. */
  planned?: boolean;
}

export const SERVICES: Service[] = [
  {
    id: "website",
    name: "aracle.ch",
    description: "Website und Team-Bereich",
    group: "Website & Apps",
    check: { type: "http", url: `${COMPANY.url}/robots.txt` },
    public: true,
    href: COMPANY.url,
  },
  {
    id: "milvia",
    name: "Milvia",
    description: "Web-App für RS und WK",
    group: "Website & Apps",
    check: { type: "http", url: "https://milvia.ch" },
    public: true,
    href: "https://milvia.ch",
  },
  {
    id: "highside",
    name: "highside.ch",
    description: "Shop und Website von Highside",
    group: "Website & Apps",
    check: { type: "http", url: "https://highside.ch" },
    public: true,
    href: "https://highside.ch",
  },
  {
    id: "discord-bot",
    name: "Discord-Bot",
    description: "Moderation, Ränge und News auf den Discord-Servern",
    group: "Community",
    check: { type: "bot", url: "https://bot.aracle.ch/api/site/health" },
    public: true,
  },
  {
    id: "game-netzwerk",
    name: "Minecraft-Netzwerk",
    description: "Einstieg über play.aracle.ch",
    group: "Game-Server",
    check: { type: "game", id: "netzwerk" },
    public: true,
  },
  {
    id: "minecraft",
    name: "AracleSMP",
    description: "Survival-Server der Community",
    group: "Game-Server",
    check: { type: "game", id: "smp" },
    public: true,
    href: "/smp",
  },
  {
    id: "game-astra",
    name: "Aracle Astra",
    description: "Privater Vanilla+-Server für Freunde",
    group: "Game-Server",
    check: { type: "game", id: "astra" },
    public: true,
  },
  {
    id: "game-stickfight",
    name: "Aracle Stickfight",
    description: "Minispiel im Minecraft-Netzwerk",
    group: "Game-Server",
    check: { type: "game", id: "stickfight" },
    public: true,
  },
  {
    id: "game-valheim",
    name: "Aracle Valheim",
    description: "Valheim mit Crossplay, Beitritt per Join-Code",
    group: "Game-Server",
    check: { type: "game", id: "valheim" },
    public: true,
  },
  {
    id: "game-ttt",
    name: "Aracle TTT",
    description: "Garry's Mod, play.aracle.ch:27015",
    group: "Game-Server",
    check: { type: "game", id: "ttt" },
    public: true,
  },
  // Weitere Dienste aus dem Homelab, sobald sie eine öffentliche Adresse haben, z. B.:
  // { id: "panel", name: "Game-Panel", description: "Pterodactyl", group: "Infrastruktur",
  //   check: { type: "http", url: "https://panel.aracle.cloud" }, public: true },
  // { id: "vault", name: "Vaultwarden", description: "Passwörter", group: "Infrastruktur",
  //   check: { type: "http", url: "https://vault.aracle.cloud/alive" }, public: false },
];

export const STATUS_GROUPS = ["Website & Apps", "Community", "Game-Server", "Infrastruktur"] as const;

/** Nach so vielen Fehlschlägen in Folge kommt ein Alarm und eine Meldung zum Prüfen (je eine Minute).
 *  Öffentlich als Ausfall gilt sie erst, wenn ein Admin sie im Dashboard bestätigt. */
export const FAILS_BEFORE_ALERT = 3;
