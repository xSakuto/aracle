import { NextResponse } from "next/server";
import { levelOf } from "@/lib/ttt-level";

export const dynamic = "force-dynamic";

const BOT = process.env.BOT_API_URL ?? "https://bot.aracle.ch";

/** Name und Bild aus dem öffentlichen Steam-Profil. Fehlt etwas, zeigt die Seite es einfach nicht. */
async function steamProfile(id: string) {
  try {
    const res = await fetch(`https://steamcommunity.com/profiles/${id}?xml=1`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(4000) });
    const xml = res.ok ? await res.text() : "";
    const pick = (tag: string) => xml.match(new RegExp(`<${tag}><!\\[CDATA\\[(.*?)\\]\\]></${tag}>`))?.[1] ?? null;
    const avatar = pick("avatarMedium");
    return { name: pick("steamID")?.slice(0, 64) ?? null, avatar: avatar && /^https:\/\/avatars\.[a-z.]+\/[\w./-]+$/.test(avatar) ? avatar : null };
  } catch {
    return { name: null, avatar: null };
  }
}

async function progress(id: string) {
  try {
    const res = await fetch(`${BOT}/api/site/ttt-level/${id}`, { cache: "no-store", signal: AbortSignal.timeout(4000) });
    if (!res.ok) return null;
    const data = (await res.json()) as { xp: number | null; linked: boolean };
    // Verborgene Profile: kein Level, nur ob verknüpft ist
    return { linked: data.linked === true, level: typeof data.xp === "number" ? levelOf(data.xp) : null };
  } catch {
    return null;
  }
}

// Für den Ladebildschirm des TTT-Servers (public/ttt-laden). Garry's Mod übergibt dort die Steam-ID.
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^7656119\d{10}$/.test(id)) return NextResponse.json({ error: "unbekannt" }, { status: 400 });
  const [profile, own] = await Promise.all([steamProfile(id), progress(id)]);
  return NextResponse.json({ ...profile, known: own !== null, linked: own?.linked ?? null, level: own?.level ?? null }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
}
