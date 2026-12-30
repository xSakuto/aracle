import type { ReactNode } from "react";
import TopicArt from "@/components/news/TopicArt";
import { TOPICS } from "@/data/news";

/** Die gezeichneten Berge kommen fertig vom Server, ihre Daten sollen nicht in den Editor. */
export const topicArts = (): Record<string, ReactNode> => Object.fromEntries(TOPICS.map((t) => [t.key, <TopicArt key={t.key} topic={t.key} />]));
