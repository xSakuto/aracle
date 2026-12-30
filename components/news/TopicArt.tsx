import Ridge from "@/components/alpine/Ridge";
import { GLAERNISCH } from "@/data/panorama/glaernisch";
import { SCHILT } from "@/data/panorama/schilt";
import { TOEDI } from "@/data/panorama/toedi";
import { WIGGIS } from "@/data/panorama/wiggis";

// Beiträge ohne Bild bekommen einen Glarner Berg als Linie. Jedes Thema hat seinen eigenen.
const VIEW = { aracle: GLAERNISCH, sakuto: TOEDI, swizzly: WIGGIS, highside: SCHILT, vanilla: TOEDI, atc: WIGGIS } as const;

export default function TopicArt({ topic }: { topic: string }) {
  const data = VIEW[topic as keyof typeof VIEW] ?? GLAERNISCH;
  return <Ridge data={data} depths={[2, 1]} drawn className="h-full w-full" />;
}
