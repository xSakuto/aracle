import { BOT_HEADS, BotListSkeleton, BotLoading } from "@/components/dashboard/bot/Shell";

export default function Loading() {
  return <BotLoading head={BOT_HEADS.moderation}><BotListSkeleton avatar={false} /></BotLoading>;
}
