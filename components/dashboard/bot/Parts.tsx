import type { ReactNode } from "react";
import { Block } from "@/components/dashboard/ui/Page";
import type { Person } from "@/lib/bot-types";

// Gemeinsame Teile der Bot-Ansichten: Kennzahlen und Ranglisten.

export function Stats({ items }: { items: { label: string; value: ReactNode; sub?: string }[] }) {
  return (
    <dl className="dash-kpis" data-n={items.length}>
      {items.map((s) => (
        <div key={s.label} className="dash-kpi">
          <dt className="text-sm text-muted">{s.label}</dt>
          <dd className="nums mt-1 font-display text-2xl font-bold leading-tight tracking-[-0.03em]">{s.value}</dd>
          {s.sub && <dd className="nums text-sm text-muted">{s.sub}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function Ranking<P extends Person>({ title, people, value }: { title: string; people: P[]; value: (p: P) => string }) {
  return (
    <Block title={title}>
      {people.length === 0 ? (
        <p className="py-3 text-muted">Noch keine Daten.</p>
      ) : (
        <ol className="dash-rows">
          {people.map((p, i) => (
            <li key={p.id} className="flex min-h-12 items-center gap-4 py-2">
              <span className="nums w-5 shrink-0 text-right text-sm text-muted">{i + 1}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.avatar} alt="" width={28} height={28} loading="lazy" decoding="async" className="h-7 w-7 shrink-0 rounded-full bg-raised object-cover" />
              <span className="min-w-0 flex-1 truncate">{p.name}</span>
              <span className="nums shrink-0 text-sm text-muted">{value(p)}</span>
            </li>
          ))}
        </ol>
      )}
    </Block>
  );
}
