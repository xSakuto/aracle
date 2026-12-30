import type { NewsPost } from "@/data/news";
import { cleanArticle } from "@/data/news-article";

// Erfundene Beiträge für die Vorschau, nur lokal. Bilder stammen aus den Projekten.
const text = "Das ist ein erfundener Absatz für die Vorschau. Er zeigt, wie **fetter Text**, *kursiver Text*, `Code` und ein [Link](https://aracle.ch) im Artikel aussehen, und ist lang genug, damit man den Zeilenfall beurteilen kann.";
const long = `${text}\n\nHier kommt ein zweiter Absatz mit etwas mehr Inhalt, damit der Rhythmus zwischen den Abschnitten sichtbar wird.\n\n## Ein Zwischentitel\n${text}\n\n- Erster Punkt\n- Zweiter Punkt mit etwas mehr Text\n- Dritter Punkt\n\n> Ein eingerücktes Zitat mitten im Text.`;
const HERO = "/images/hero/kloentalersee-1280.webp";
const WEAZEL = "/images/rexusmods/weazel-news-seite.webp";
const FLEET = "/images/rexusmods/weazel-news-flotte.webp";

export const samplePosts = (now: number): NewsPost[] => {
  const post = (n: number, p: Partial<NewsPost>, article: unknown): NewsPost => ({
    id: `0000000${n}-0000-4000-8000-000000000000`,
    topic: "aracle", template: "update", title: `Beispielbeitrag ${n}`, body: text, signature: "Sakuto 🪽", useEmbed: false, imageUrl: null,
    author: { name: "Mia Muster", slug: "beispiel" },
    publishedAt: new Date(now - n * 3 * 86_400_000).toISOString(),
    ...p,
    article: article ? cleanArticle(article) : null,
  });
  return [
    post(1, { title: "Beispiel: Alle Bausteine auf einmal" }, {
      lead: "Der Anriss fasst in ein, zwei Sätzen zusammen, worum es geht, und steht auch in der Übersicht.",
      cover: HERO, an: { initiale: true },
      blocks: [
        { kind: "text", v: { text: long } },
        { kind: "bild", v: { url: WEAZEL, alt: "Beispielbild", caption: "Eine Bildlegende.", width: "breit", format: "breit" } },
        { kind: "zitat", v: { text: "Ein herausgestelltes Zitat, das auch über zwei Zeilen gehen darf.", name: "Mia Muster" } },
        { kind: "zahlen", v: { width: "breit" }, items: [{ wert: "123", text: "Beispielwert" }, { wert: "4.5.6", text: "Version" }, { wert: "7", text: "Neue Funktionen" }] },
        { kind: "bildtext", v: { url: FLEET, text: `### Bild und Text\n${text}`, seite: "rechts", width: "breit" } },
        { kind: "changelog", v: { titel: "Version 4.5.6", tone: "flaeche" }, items: [{ art: "Neu", text: "Etwas ganz Neues" }, { art: "Verbessert", text: "Läuft jetzt schneller" }, { art: "Behoben", text: "Ein Fehler weniger" }, { art: "Entfernt", text: "Altes ist weg" }] },
        { kind: "hinweis", v: { art: "wichtig", titel: "Bitte beachten", text: "Am Beispieltag gibt es einen kurzen Unterbruch." } },
        { kind: "video", v: { url: "https://youtu.be/aaaaaaaaaaa", titel: "Beispielvideo", poster: HERO, width: "breit" } },
        { kind: "schritte", items: [{ titel: "Erster Schritt", text }, { titel: "Zweiter Schritt", text: "Kurz und klar." }] },
        { kind: "galerie", v: { layout: "mosaik", width: "breit" }, items: [{ url: HERO }, { url: WEAZEL }, { url: FLEET }, { url: HERO }] },
        { kind: "vergleich", v: { a: WEAZEL, b: FLEET, width: "breit" } },
        { kind: "fragen", items: [{ titel: "Wann geht es los?", text: "Bald." }, { titel: "Was kostet das?", text: "Nichts." }] },
        { kind: "code", v: { titel: "Konsole", text: "npm run beispiel\n[Added] Eine Zeile" } },
        { kind: "trenner", v: { art: "berg" } },
        { kind: "projekt", v: { slug: "beer-game", width: "breit" } },
        { kind: "links", items: [{ text: "Hauptknopf", url: "https://aracle.ch", art: "voll" }, { text: "Alle Projekte", url: "/projekte", art: "leise" }] },
      ],
    }),
    post(2, { title: "Beispiel: Titel im Bild", topic: "swizzly", template: "video" }, { lead: "Titelbild über die ganze Breite.", cover: WEAZEL, design: { kopf: "voll", groesse: "gross" }, blocks: [{ kind: "text", v: { text: long } }] }),
    post(3, { title: "Beispiel: Hell und geteilt", topic: "highside" }, { lead: "Heller Hintergrund, Titel neben dem Bild.", cover: HERO, design: { kopf: "geteilt", grund: "firn" }, blocks: [{ kind: "text", v: { text: long, spalten: "2", width: "breit" } }, { kind: "zitat", v: { text: "Auch hier passen sich die Farben an.", tone: "akzent", width: "voll" } }, { kind: "links", items: [{ text: "Knopf", url: "/projekte" }] }] }),
    post(4, { title: ":star: Beispiel ohne Artikel, nur mit dem Text aus Discord".replace(":star: ", "⭐ "), topic: "atc", template: "changelog", body: `${text}\n\n\`\`\`ini\n[Added]   Etwas Neues\n[Fixed]   Etwas Altes\n\`\`\`` }, null),
    post(5, { title: "Beispiel: Nur Titel, sehr gross", topic: "vanilla", template: "status" }, { design: { kopf: "text", groesse: "gross", lage: "mitte", grund: "ton" }, blocks: [{ kind: "text", v: { text: long } }] }),
  ];
};
