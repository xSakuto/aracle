import { NextResponse } from "next/server";
import { isChannelBrand } from "@/data/channels";
import { getChannelStats } from "@/lib/channels";

export const dynamic = "force-dynamic";

// Summierte Kanalzahlen für die Live-Anzeige auf den Projektseiten.
export async function GET(_req: Request, { params }: { params: Promise<{ brand: string }> }) {
  const { brand } = await params;
  if (!isChannelBrand(brand)) return NextResponse.json({ error: "unbekannt" }, { status: 404 });
  return NextResponse.json(await getChannelStats(brand), {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
  });
}
