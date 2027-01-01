import { NextResponse } from "next/server";
import { levelOf } from "@/lib/ttt-level";

export const dynamic = "force-dynamic";

const BOT = process.env.BOT_API_URL ?? "https://bot.aracle.ch";

/** Name und Bild holt der Bot beim öffentlichen Steam-Profil und merkt sie sich. */
async function profile(id: string) {
  try {
    const res = await fetch(`${BOT}/api/site/ttt-level/${id}`, { cache: "no-store", signal: AbortSignal.timeout(6000) });
    if (!res.ok) return null;
    const data = (await res.json()) as { xp: number | null; linked: boolean; name?: string | null; avatar?: string | null };
    // Verborgene Profile: kein Level, nur ob verknüpft ist
    return { name: data.name ?? null, avatar: data.avatar ?? null, linked: data.linked === true, level: typeof data.xp === "number" ? levelOf(data.xp) : null };
  } catch {
    return null;
  }
}

// Für den Ladebildschirm des TTT-Servers (public/ttt-laden). Garry's Mod übergibt dort die Steam-ID.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^7656119\d{10}$/.test(id)) return NextResponse.json({ error: "unbekannt" }, { status: 400 });
  const own = await profile(id);
  return NextResponse.json({ known: own !== null, ...own }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
}
