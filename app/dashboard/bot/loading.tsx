import { BOT_HEADS, BotLoading, BotOverviewSkeleton } from "@/components/dashboard/bot/Shell";

export default function Loading() {
  return <BotLoading head={BOT_HEADS.overview}><BotOverviewSkeleton /></BotLoading>;
}
