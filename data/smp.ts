// Aracle Minecraft-Netzwerk. Nur Dinge, die auf den Servern wirklich laufen (Stand Dezember 2026).
// Discord-Einladung hier eintragen, dann erscheint der direkte Beitreten-Button.
export const SMP_DISCORD_INVITE: string | null = "https://discord.gg/HTQjfRJ3Zm";
export const SMP_ADDRESS = "play.aracle.ch";

/** Springt nur ein, wenn games.aracle.ch keine Version liefert */
export const SMP_VERSION_FALLBACK = "26.3";

export const WORLDS = [
  {
    id: "smp",
    name: "AracleSMP",
    kind: "Survival, offen für alle",
    text: "Die Hauptwelt. Du nimmst einen Beruf an, verdienst Taler, sicherst dir Land und handelst mit anderen.",
    image: "/images/smp/smp-world.webp",
    position: "50% 50%",
  },
  {
    id: "astra",
    name: "Astra",
    kind: "Vanilla+, für Freunde",
    text: "Unser privater Survival-Server: schwieriger, näher am Original und mit ein paar Überraschungen, die nur kennt, wer dort spielt.",
    image: "/images/smp/smp-cherry.webp",
    position: "50% 72%",
  },
] as const;

export const MINIGAMES: { name: string; text: string }[] = [
  { name: "Duels", text: "1 gegen 1 als Classic, Small oder Gladiator" },
  { name: "Rush", text: "1 gegen 1, wer zuerst das Bett abbaut" },
  { name: "Battle", text: "2 bis 8 Spieler, Kistenloot und PvP" },
  { name: "Tumble", text: "2 bis 8 Spieler, mit Schneebällen oder auf verschwindendem Boden" },
  { name: "Glide", text: "Elytra-Strecken, solo oder bis 10 Spieler" },
  { name: "Jump & Run", text: "Drei Schwierigkeiten, auf Zeit und mit Checkpoints" },
];

export const FEATURES: { title: string; text: string }[] = [
  { title: "Berufe und Taler", text: "Holzfäller, Miner, Farmer oder Jäger: Mit deinem Beruf verdienst du Taler, die Währung auf dem SMP." },
  { title: "Acht Skills", text: "Bergbau, Forstwirtschaft, Landwirtschaft, Kampf, Angeln, Verzaubern, Alchemie und Erkundung steigen mit dem, was du tust." },
  { title: "Eigenes Land", text: "Zwei Grundstücke sind gratis, weitere kaufst du mit Talern. Was darauf steht, ist geschützt, und Freunde lässt du selbst rein." },
  { title: "Shops und Börse", text: "Ab Level 5 eröffnest du einen Shop auf deinem Grundstück. Rohstoffe handelst du über die Aracle Exchange." },
  { title: "Sammlungen und Items", text: "Wer sammelt, schaltet Rezepte für eigene Werkzeuge und Accessoires frei." },
  { title: "Kein Pay-to-Win", text: "Vorteile gibt es nur fürs Spielen, nicht für Geld." },
];

/** Eine Rangleiter für Minecraft und Discord, nach Aracle-Level */
export const RANKS: [string, number][] = [
  ["Neuling", 1], ["Member", 3], ["Stammi", 7], ["Veteran", 12], ["Meister", 18],
  ["Elite", 25], ["Ikone", 32], ["Legende", 40], ["Unikat", 50],
];
