import type { Assignee, InquiryEvent, InquiryRow } from "@/components/dashboard/InquiryBoard";
import type { NewsListRow } from "@/components/dashboard/NewsList";
import type { ProjectListRow } from "@/components/dashboard/projects/ProjectList";
import type { TeamRow } from "@/components/dashboard/TeamTable";
import type { OpenIncident } from "@/lib/dashboard/attention";
import type {
  Account,
  BotSummary,
  ChannelRow,
  GameNow,
  InquirySummary,
  NewsSummary,
  ProjectSummary,
  ServiceNow,
  UpdateSummary,
} from "@/lib/dashboard/types";

// Erfundene Beispieldaten für die Vorschau. Nichts davon stammt aus der Datenbank.

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export function sample(now: number) {
  const before = (ms: number) => new Date(now - ms).toISOString();

  const account: Account = { name: "Mia Muster", detail: "Beispielkonto", photo: null, accent: "#f3f1ec" };

  const inquiries: InquirySummary[] = [
    { id: "b1", name: "Erika Beispiel", company: "Beispiel AG", type: "Webseite", status: "neu", createdAt: before(5 * HOUR), assignedTo: null },
    { id: "b2", name: "Hans Platzhalter", company: null, type: "Hosting", status: "neu", createdAt: before(2 * DAY), assignedTo: null },
    { id: "b3", name: "Petra Probe", company: "Probe GmbH mit einem ziemlich langen Firmennamen", type: "Video", status: "in_bearbeitung", createdAt: before(6 * DAY), assignedTo: "ich" },
  ];
  const incidents: OpenIncident[] = [{ id: 1, name: "Beispieldienst C", startedAt: before(12 * 60_000), resolvedAt: null }];
  const drafts: NewsSummary[] = [{ id: "n1", title: "Beispiel: Entwurf für den Herbst", topic: "aracle", state: "entwurf", at: before(DAY), href: "#" }];
  const news: NewsSummary[] = [
    ...drafts,
    { id: "n2", title: "Beispiel: Geplante Ankündigung", topic: "aracle", state: "geplant", at: before(-2 * DAY), href: "#" },
    { id: "n3", title: "Beispiel: Ein Beitrag mit einem langen Titel, der in der Zeile gekürzt werden muss", topic: "aracle", state: "live", at: before(4 * DAY), href: "#" },
  ];

  const services: ServiceNow[] = [
    { id: "s1", name: "Beispieldienst A", group: "Beispiel", state: "up", detail: "", latency: 42 },
    { id: "s2", name: "Beispieldienst B", group: "Beispiel", state: "up", detail: "", latency: 118 },
    { id: "s3", name: "Beispieldienst C", group: "Beispiel", state: "down", detail: "Zeitüberschreitung", latency: null },
    { id: "s4", name: "Beispieldienst D", group: "Beispiel", state: "unknown", detail: "", latency: null },
  ];
  const games: GameNow[] = [
    { id: "g1", name: "Beispielserver 1", state: "online", players: { online: 7, max: 40 }, detail: "" },
    { id: "g2", name: "Beispielserver 2", state: "starting", players: null, detail: "" },
    { id: "g3", name: "Beispielserver 3", state: "offline", players: null, detail: "" },
  ];
  const channels: ChannelRow[] = ["Beispielmarke A", "Beispielmarke B"].map((brand, i) => ({
    brand,
    views: i ? 23_456 : 1_234_567,
    followers: i ? 789 : 12_345,
    at: before(HOUR),
    channels: [
      { platform: "youtube", url: "#", followers: i ? 456 : 6_789, views: i ? 12_345 : 987_654, stale: false, at: before(HOUR) },
      { platform: "tiktok", url: "#", followers: i ? 333 : 5_556, views: i ? 11_111 : 246_913, stale: i === 1, at: before(3 * DAY) },
    ],
  }));
  const projects: ProjectSummary[] = [
    { slug: "a", title: "Beispielprojekt A", status: "Aktiv", role: "Leitung", mark: null, hidden: false },
    { slug: "b", title: "Beispielprojekt B", status: "In Arbeit", role: "Schnitt", mark: null, hidden: true },
  ];
  const updates: UpdateSummary[] = [
    { id: "u1", project: "Beispielprojekt A", title: "Beispiel: Neue Funktion", version: "1.2.0", at: before(DAY), author: "Mia Muster", href: "#" },
    { id: "u2", project: "Beispielprojekt B", title: "Beispiel: Fehler behoben", version: "", at: before(9 * DAY), author: null, href: "#" },
  ];
  const bot: BotSummary = { guild: "Beispielserver", version: "0.0.0", members: 1234, inVoice: 5, counting: { streak: 87, record: 456 }, wordchain: { streak: 12, record: 90 } };

  // IDs sind absichtlich keine gültigen Datenbank-IDs: Klicks auf dem Board können nichts verändern
  const people: Assignee[] = [
    { id: "ich", name: "Mia Muster", photo: null, accent: "#f3f1ec" },
    { id: "du", name: "Max Vorlage", photo: null, accent: "#c4c0b7" },
  ];
  const text = "Das ist eine erfundene Beispielanfrage. Wir brauchen etwas Neues und möchten gerne wissen, wie ihr vorgeht.";
  const board: InquiryRow[] = [
    { id: "b1", name: "Erika Beispiel", company: "Beispiel AG", status: "neu", assigned_to: null, description: text, age: 5 * HOUR },
    { id: "b2", name: "Hans Platzhalter", company: null, status: "neu", assigned_to: null, description: Array(5).fill(text).join(" "), age: 2 * DAY },
    { id: "b3", name: "Petra Probe", company: "Probe GmbH", status: "in_bearbeitung", assigned_to: "ich", description: text, age: 6 * DAY },
    ...Array.from({ length: 14 }, (_, i) => ({ id: `a${i}`, name: `Archiv ${i + 1}`, company: null, status: "archiviert", assigned_to: null, description: text, age: (10 + i) * DAY })),
  ].map(({ age, ...r }) => ({
    ...r,
    status: r.status as InquiryRow["status"],
    created_at: before(age),
    email: "name@example.com",
    project_type: "web",
    budget: "2k-5k",
    note: r.assigned_to ? "Beispielnotiz: Offerte bis Freitag." : "",
  }));
  const events: InquiryEvent[] = [{ inquiry_id: "b3", actor_name: "Max Vorlage", action: "zugewiesen", detail: "Mia Muster", created_at: before(5 * DAY) }];

  const newsList: NewsListRow[] = Array.from({ length: 18 }, (_, i) => ({
    id: `n${i}`,
    title: `Beispielbeitrag Nummer ${i + 1}`,
    topic: "aracle",
    template: "update",
    state: i === 0 ? "geplant" : i < 3 ? "entwurf" : "live",
    at: before((i * 3 - 2) * DAY),
    author: i % 2 ? "Mia Muster" : "Max Vorlage",
  }));
  const projectList: ProjectListRow[] = Array.from({ length: 9 }, (_, i) => ({
    slug: `beispiel-${i}`,
    title: `Beispielprojekt ${String.fromCharCode(65 + i)}`,
    category: "Beispiel",
    status: i % 3 ? "Aktiv" : "Abgeschlossen",
    mark: null,
    hidden: i === 4,
    mine: i < 2,
    updates: i,
    editedAt: i % 2 ? before(i * 5 * DAY) : null,
  }));
  const team: TeamRow[] = [
    { id: "ich", name: "Mia Muster", role: "Leitung", admin: true, photo: null, accent: "#f3f1ec", projects: ["Beispielprojekt A", "Beispielprojekt B"], rights: [], login: "aktiv", lastLogin: "heute", website: "sichtbar" },
    { id: "du", name: "Max Vorlage", role: "Video & Schnitt", admin: false, photo: null, accent: "#c4c0b7", projects: ["Beispielprojekt B"], rights: ["News", "Anfragen"], login: "aktiv", lastLogin: "", website: "projektseiten" },
    { id: "neu", name: "Nora Neu", role: "", admin: false, photo: null, accent: "#a3a19c", projects: [], rights: [], login: "eingeladen", lastLogin: "", website: "versteckt" },
  ];

  return { account, inquiries, incidents, drafts, news, services, games, channels, projects, updates, bot, people, board, events, newsList, projectList, team };
}
