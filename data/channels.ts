import type { SocialType } from "@/data/socials";

// Kanäle, deren öffentliche Zahlen live geholt und zusammengezählt werden.
// `snapshot` ist der letzte von Hand geprüfte Stand. Er springt nur ein, wenn eine
// Plattform gar nicht antwortet, damit die Summe nicht plötzlich einbricht.

export type ChannelPlatform = Extract<SocialType, "youtube" | "tiktok" | "twitch">;

export interface ChannelSource {
  platform: ChannelPlatform;
  /** Name auf der Plattform, ohne @ */
  handle: string;
  url: string;
  /** Nur YouTube: Kanal-ID */
  channelId?: string;
  snapshot: { followers: number; views?: number; likes?: number; videos?: number };
}

export const SNAPSHOT_DATE = "2026-12-28T18:00:00+01:00";

export const CHANNELS = {
  sakuto: [
    {
      platform: "youtube",
      handle: "Sakuto.mp4",
      url: "https://www.youtube.com/@Sakuto.mp4",
      channelId: "UCQmuxJXLoovdUOQcaQnyFTA",
      snapshot: { followers: 916, views: 594664, videos: 42 },
    },
    {
      platform: "tiktok",
      handle: "sakuto.mp4",
      url: "https://www.tiktok.com/@sakuto.mp4",
      snapshot: { followers: 190, views: 121059, likes: 11800, videos: 9 },
    },
    {
      platform: "twitch",
      handle: "xsakuto",
      url: "https://www.twitch.tv/xsakuto",
      snapshot: { followers: 128 },
    },
  ],
  swizzly: [
    {
      platform: "youtube",
      handle: "swizzly690",
      url: "https://www.youtube.com/@swizzly690",
      channelId: "UCM7MsGKJAniBSAloifLcJ-Q",
      snapshot: { followers: 7, views: 15623, videos: 19 },
    },
    {
      platform: "tiktok",
      handle: "swizzly690",
      url: "https://www.tiktok.com/@swizzly690",
      snapshot: { followers: 2219, views: 115031, likes: 130400, videos: 10 },
    },
  ],
} satisfies Record<string, ChannelSource[]>;

export type ChannelBrand = keyof typeof CHANNELS;
export const isChannelBrand = (s: string): s is ChannelBrand => Object.hasOwn(CHANNELS, s);
