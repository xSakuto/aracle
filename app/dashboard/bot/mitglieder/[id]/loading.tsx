import { BOT_HEADS, BotListSkeleton, BotLoading } from "@/components/dashboard/bot/Shell";

export default function Loading() {
  return <BotLoading head={{ ...BOT_HEADS.member, back: { href: "/dashboard/bot/mitglieder", label: "Mitglieder" } }}><BotListSkeleton rows={5} /></BotLoading>;
}
