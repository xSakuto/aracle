import { ago, count } from "@/lib/dashboard/format";
import type { AttentionData, AttentionItem, InquirySummary, Loaded } from "@/lib/dashboard/types";

export interface OpenIncident {
  id: number;
  name: string;
  startedAt: string;
  resolvedAt: string | null;
}

export interface AttentionInput {
  now: number;
  myId: string;
  /** null: Bereich nicht freigeschaltet */
  inquiries: Loaded<InquirySummary[]> | null;
  incidents: Loaded<OpenIncident[]> | null;
  drafts: Loaded<{ id: string; title: string; at: string }[]> | null;
  neverLoggedIn: Loaded<{ name: string }[]> | null;
  profileGaps: string[];
}

const names = (list: string[]) => (list.length <= 3 ? list.join(", ") : `${list.slice(0, 3).join(", ")} und ${list.length - 3} weitere`);

// Was heute Aufmerksamkeit braucht, das Dringendste zuerst. Reine Funktion ohne Datenbank.
export function buildAttention(input: AttentionInput): AttentionData {
  const { now, myId } = input;
  const items: AttentionItem[] = [];
  const failed: string[] = [];

  if (input.incidents?.ok === false) failed.push("Status");
  if (input.incidents?.ok && input.incidents.data.length) {
    const list = input.incidents.data;
    const down = list.filter((i) => !i.resolvedAt);
    items.push({
      id: "status",
      title: down.length
        ? `${names([...new Set(down.map((i) => i.name))])} antwortet nicht`
        : `${count(list.length, "Statusmeldung", "Statusmeldungen")} prüfen`,
      detail: down.length ? `Seit ${ago(down[0].startedAt, now).replace(/^vor /, "")}, noch nicht bestätigt` : "Echter Ausfall oder Fehlalarm?",
      href: "/dashboard/status",
      level: "jetzt",
    });
  }

  if (input.inquiries?.ok === false) failed.push("Anfragen");
  if (input.inquiries?.ok) {
    const fresh = input.inquiries.data.filter((r) => r.status === "neu");
    const mine = input.inquiries.data.filter((r) => r.status === "in_bearbeitung" && r.assignedTo === myId);
    if (fresh.length) {
      const oldest = fresh.reduce((a, b) => (a.createdAt < b.createdAt ? a : b));
      items.push({
        id: "anfragen-neu",
        title: `${count(fresh.length, "neue Anfrage", "neue Anfragen")} beantworten`,
        detail: `${fresh.length === 1 ? "Eingegangen" : "Die älteste kam"} ${ago(oldest.createdAt, now)}, von ${oldest.name}`,
        href: "/dashboard/anfragen",
        level: "jetzt",
      });
    }
    if (mine.length) {
      items.push({
        id: "anfragen-mein",
        title: `${count(mine.length, "Anfrage liegt", "Anfragen liegen")} bei dir`,
        detail: names(mine.map((r) => r.name)),
        href: "/dashboard/anfragen",
        level: "bald",
      });
    }
  }

  if (input.drafts?.ok === false) failed.push("News");
  if (input.drafts?.ok) {
    for (const d of input.drafts.data.slice(0, 3)) {
      items.push({ id: `entwurf-${d.id}`, title: `Entwurf fertigstellen: ${d.title}`, href: `/dashboard/news/${d.id}`, level: "bald" });
    }
    const more = input.drafts.data.length - 3;
    if (more > 0) {
      items.push({ id: "entwurf-mehr", title: `${count(more, "weiterer Entwurf", "weitere Entwürfe")} in den News`, href: "/dashboard/news", level: "bald" });
    }
  }

  if (input.neverLoggedIn?.ok === false) failed.push("Team");
  if (input.neverLoggedIn?.ok && input.neverLoggedIn.data.length) {
    const list = input.neverLoggedIn.data;
    items.push({
      id: "team-login",
      title: `${count(list.length, "Person hat", "Personen haben")} sich noch nie eingeloggt`,
      detail: names(list.map((p) => p.name)),
      href: "/dashboard/team",
      level: "profil",
    });
  }

  if (input.profileGaps.length) {
    items.push({
      id: "profil",
      title: "Dein Profil vervollständigen",
      detail: `Es fehlt noch: ${input.profileGaps.join(", ")}`,
      href: "/dashboard/profil",
      level: "profil",
    });
  }

  return { items, failed };
}
