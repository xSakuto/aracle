import { unstable_cache } from "next/cache";
import { CHANNELS, SNAPSHOT_DATE, type ChannelBrand, type ChannelPlatform, type ChannelSource } from "@/data/channels";

// Öffentliche Zahlen von YouTube, TikTok und Twitch, alle zehn Minuten neu.
// Antwortet eine Plattform nicht, bleibt ihr letzter guter Wert stehen.

export const CHANNEL_TTL = 600;

export interface ChannelNumbers {
  followers: number;
  /** YouTube: alle Aufrufe des Kanals. TikTok: nur die neusten Videos, mehr ist nicht öffentlich. */
  views?: number;
  likes?: number;
  /** YouTube: Videos auf dem Kanal. TikTok: Videos, deren Aufrufe in `views` stecken. */
  videos?: number;
}

export interface ChannelStat extends ChannelNumbers {
  platform: ChannelPlatform;
  handle: string;
  url: string;
  /** Wann die Zahl geholt wurde */
  at: string;
  /** Älter als eine Stunde, etwa weil die Plattform gerade drosselt. Wird dann einzeln angeschrieben. */
  stale: boolean;
}

export interface BrandStats {
  views: number;
  followers: number;
  likes: number;
  /** Neuster Stand; Kanäle mit älteren Zahlen sind mit `stale` markiert */
  at: string;
  channels: ChannelStat[];
}

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36";

async function text(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9", ...headers },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${new URL(url).hostname} antwortet mit ${res.status}`);
  return res.text();
}

/** "594,664 views", "1.23K subscribers" oder "2M" als Zahl */
export function parseCount(s: string | undefined): number | undefined {
  const m = s?.match(/([\d.,]+)\s*([KMB])?\b/i);
  if (!m) return undefined;
  const n = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(n)) return undefined;
  const factor = { K: 1e3, M: 1e6, B: 1e9 }[(m[2] ?? "").toUpperCase()] ?? 1;
  return Math.round(n * factor);
}

async function youtube(c: ChannelSource): Promise<ChannelNumbers> {
  const key = process.env.YOUTUBE_API_KEY;
  if (key) {
    const raw = await text(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${c.channelId}&key=${key}`);
    const s = JSON.parse(raw).items?.[0]?.statistics;
    if (!s) throw new Error("YouTube API ohne Statistik");
    return { followers: Number(s.subscriberCount), views: Number(s.viewCount), videos: Number(s.videoCount) };
  }
  // Ohne Schlüssel: die Infoseite des Kanals. SOCS überspringt den Cookie-Hinweis.
  const html = await text(`https://www.youtube.com/channel/${c.channelId}/about?hl=en&gl=US`, { Cookie: "SOCS=CAI" });
  const field = (name: string) => parseCount(html.match(new RegExp(`"${name}":"([^"]+)"`))?.[1]);
  const followers = field("subscriberCountText");
  const views = field("viewCountText");
  if (followers === undefined || views === undefined) throw new Error("YouTube-Infoseite ohne Zahlen");
  return { followers, views, videos: field("videoCountText") };
}

async function tiktok(c: ChannelSource): Promise<ChannelNumbers> {
  // Die Einbettung ist die einzige öffentliche Stelle mit Aufrufen pro Video.
  const html = await text(`https://www.tiktok.com/embed/@${c.handle}`);
  const num = (name: string) => {
    const m = html.match(new RegExp(`"${name}":(\\d+)`));
    return m ? Number(m[1]) : undefined;
  };
  const followers = num("followerCount");
  const plays = [...html.matchAll(/"playCount":(\d+)/g)].map((m) => Number(m[1]));
  if (followers === undefined || plays.length === 0) throw new Error("TikTok-Einbettung ohne Zahlen");
  return { followers, likes: num("heartCount"), views: plays.reduce((a, b) => a + b, 0), videos: plays.length };
}

async function twitch(c: ChannelSource): Promise<ChannelNumbers> {
  const raw = (await text(`https://decapi.me/twitch/followcount/${c.handle}`)).trim();
  if (!/^\d+$/.test(raw)) throw new Error("Twitch-Follower nicht lesbar");
  return { followers: Number(raw) };
}

const LOADERS: Record<ChannelPlatform, (c: ChannelSource) => Promise<ChannelNumbers>> = { youtube, tiktok, twitch };

async function loadChannel(c: ChannelSource): Promise<Omit<ChannelStat, "stale">> {
  const base = { platform: c.platform, handle: c.handle, url: c.url };
  // Fehler werden bewusst geworfen: nur so behält der Cache den letzten guten Wert.
  const cached = unstable_cache(
    async () => ({ ...(await LOADERS[c.platform](c)), at: new Date().toISOString() }),
    ["channel-stats-v1", c.platform, c.handle],
    { revalidate: CHANNEL_TTL },
  );
  try {
    return { ...base, ...(await cached()) };
  } catch (err) {
    console.warn(`Kanalzahlen ${c.platform}/${c.handle}:`, (err as Error).message);
    return { ...base, ...c.snapshot, at: SNAPSHOT_DATE };
  }
}

export async function getChannelStats(brand: ChannelBrand): Promise<BrandStats> {
  const loaded = await Promise.all((CHANNELS[brand] as ChannelSource[]).map(loadChannel));
  const hourAgo = Date.now() - 3_600_000;
  const channels = loaded.map((c) => ({ ...c, stale: c.at === SNAPSHOT_DATE || Date.parse(c.at) < hourAgo }));
  const sum = (k: "views" | "followers" | "likes") => channels.reduce((a, c) => a + (c[k] ?? 0), 0);
  return {
    views: sum("views"),
    followers: sum("followers"),
    likes: sum("likes"),
    at: channels.map((c) => new Date(c.at).toISOString()).sort().at(-1)!,
    channels,
  };
}
