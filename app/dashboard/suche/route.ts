import { loadAllProjects } from "@/lib/dashboard/data";
import type { SearchItem } from "@/lib/dashboard/nav";
import { canAccess } from "@/lib/permissions";
import { requireMember } from "@/lib/session";
import { getTeam } from "@/lib/team";

// Projekte und Personen für die Schnellsuche. Nur, was die Person auch öffnen darf.
export async function GET() {
  const { supabase, me } = await requireMember();
  const headers = { "Cache-Control": "private, no-store" };
  if (!me) return Response.json({ items: [] }, { headers });

  const mine = new Set(me.projects.map((p) => p.slug));
  const allProjects = canAccess(me, "projekte");

  const [{ projects, hidden }, people] = await Promise.all([
    loadAllProjects(),
    me.is_admin
      ? supabase
          .from("profiles")
          .select("id, name, role")
          .order("sort")
          .then(({ data }) =>
            ((data ?? []) as { id: string; name: string; role: string }[]).map((p): SearchItem => ({
              id: p.id,
              group: "Team",
              label: p.name,
              hint: p.role || undefined,
              href: `/dashboard/team/${p.id}`,
            })),
          )
      : getTeam().then((team) =>
          team
            .filter((m) => m.listed)
            .map((m): SearchItem => ({ id: m.id, group: "Team", label: m.name, hint: m.role || undefined, href: `/team/${m.slug}` })),
        ),
  ]);

  const items: SearchItem[] = [
    ...projects
      .filter((p) => allProjects || mine.has(p.slug))
      .map((p): SearchItem => ({
        id: p.slug,
        group: "Projekte",
        label: p.title,
        hint: hidden.has(p.slug) ? "versteckt" : p.status,
        href: `/dashboard/projekte/${p.slug}`,
        keywords: `${p.category} ${p.pillar}`,
      })),
    ...people,
  ];
  return Response.json({ items }, { headers });
}
