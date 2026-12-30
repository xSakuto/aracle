import Icon from "@/components/dashboard/ui/Icon";
import { Block, State, type Tone } from "@/components/dashboard/ui/Page";
import { RowsSkeleton } from "@/components/dashboard/ui/Skeleton";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import type { AttentionData, AttentionItem } from "@/lib/dashboard/types";

const LEVEL: Record<AttentionItem["level"], { tone: Tone; word: string }> = {
  jetzt: { tone: "danger", word: "Dringend" },
  bald: { tone: "aqua", word: "In Arbeit" },
  profil: { tone: "muted", word: "Ohne Eile" },
};

/** Die erste Frage beim Öffnen: Was braucht heute meine Aufmerksamkeit? */
export function AttentionView({ data }: { data: AttentionData }) {
  const { items, failed } = data;
  return (
    <Block title={items.length ? "Das steht an" : failed.length ? "Nicht alles geladen" : "Alles erledigt"} note={items.length || undefined} className="dash-in">
      {failed.length > 0 && (
        <p role="alert" className="py-3 text-danger">
          {failed.join(", ")} {failed.length === 1 ? "konnte" : "konnten"} gerade nicht geladen werden. Hier kann also etwas fehlen.
        </p>
      )}
      {items.length === 0 ? (
        !failed.length && <p className="py-3 text-muted">Keine offenen Anfragen, Meldungen oder Entwürfe, die auf dich warten.</p>
      ) : (
        <ul className="dash-rows">
          {items.map((it) => (
            <li key={it.id}>
              <WaitLink href={it.href} wait className="dash-row">
                <span className="min-w-0 flex-1">
                  <span className="block leading-snug">{it.title}</span>
                  {it.detail && <span className="mt-0.5 block text-sm text-muted">{it.detail}</span>}
                </span>
                <State tone={LEVEL[it.level].tone}>{LEVEL[it.level].word}</State>
                <Icon name="chevron" className="h-4 w-4 text-muted max-sm:hidden" />
              </WaitLink>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
}

export function AttentionSkeleton() {
  return (
    <Block title="Das steht an">
      <RowsSkeleton rows={3} />
    </Block>
  );
}
