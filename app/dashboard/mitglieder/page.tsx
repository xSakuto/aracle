import RightsTable from "@/components/dashboard/RightsTable";
import { PageHead, Problem } from "@/components/dashboard/ui/Page";
import { botFetch, type MemberList } from "@/lib/bot-api";
import type { RightsResponse, RightsRow } from "@/lib/rechte";
import { requireAdmin } from "@/lib/session";
import { botHealth } from "../bot/context";
import { saveRights } from "./actions";
import { HEAD } from "./head";

export const metadata = { title: HEAD.title };

const NO_AVATAR = "https://cdn.discordapp.com/embed/avatars/0.png";

export default async function MembersPage() {
  const { user } = await requireAdmin();
  const by = user.email ?? user.id;
  const [res, { health }] = await Promise.all([
    botFetch<RightsResponse>("/api/site/rights", { user: by }).catch((e: Error) => e),
    botHealth(),
  ]);

  // Ohne den echten Stand keine Tabelle: sonst sähe es aus, als hätte niemand Rechte
  if (res instanceof Error || !res.ready) {
    return (
      <>
        <PageHead {...HEAD} />
        <Problem title="Rechte konnten nicht geladen werden">{res instanceof Error ? res.message : "Der Aracle-Bot hat den heutigen Stand noch nicht übernommen."}</Problem>
      </>
    );
  }

  const people = new Map<string, RightsRow>(
    res.members.map((m) => [
      m.id,
      {
        id: m.id,
        name: m.name ?? `User ${m.id}`,
        avatar: m.avatar ?? NO_AVATAR,
        note: m.name ? "Aracle" : "Nicht mehr auf Aracle",
        rights: m.rights,
        owner: m.owner,
        unlinked: [...(m.minecraft ? [] : (["minecraft"] as const)), ...(m.steam ? [] : (["ttt"] as const))],
      },
    ]),
  );
  // Dazu alle von den übrigen Servern. Wer auf mehreren ist, erscheint einmal
  const missing: string[] = health ? [] : ["die übrigen Discord-Server"];
  await Promise.all(
    (health?.guilds.filter((g) => g.present) ?? []).map(async (g) => {
      try {
        const { members } = await botFetch<MemberList>(`/api/site/members?g=${g.id}`, { user: by });
        for (const m of members) {
          const known = people.get(m.id);
          if (known) known.note += `, ${g.name}`;
          else people.set(m.id, { id: m.id, name: m.name, avatar: m.avatar, note: g.name, rights: {}, unlinked: ["minecraft", "ttt"] });
        }
      } catch {
        missing.push(g.name);
      }
    }),
  );
  const rows = [...people.values()].sort((a, b) => a.name.localeCompare(b.name, "de-CH"));

  return (
    <>
      <PageHead {...HEAD} />
      {(res.error || missing.length > 0) && (
        <div className="mb-6 flex flex-col gap-4">
          {res.error && <Problem title="Noch nicht überall angekommen">{res.error}. Der Bot versucht es jede Minute nochmals.</Problem>}
          {missing.length > 0 && <Problem title="Die Liste ist nicht vollständig">Keine Antwort für {missing.join(", ")}.</Problem>}
        </div>
      )}
      <RightsTable rows={rows} save={saveRights} />
    </>
  );
}
