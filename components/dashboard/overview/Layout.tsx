import type { ReactNode } from "react";
import { KpiStrip } from "@/components/dashboard/overview/Kpis";
import { PageHead } from "@/components/dashboard/ui/Page";
import { Bone } from "@/components/dashboard/ui/Skeleton";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import type { NavItem } from "@/lib/dashboard/nav";

/** Kopf der Übersicht: Begrüssung, Datum, Schnellaktionen. */
export function OverviewHead({ greeting, day, actions }: { greeting: string; day: string; actions: NavItem[] }) {
  return (
    <PageHead
      title={greeting}
      help={day}
      action={actions.map((a, i) => (
        <WaitLink key={a.href} href={a.href} className={i === 0 ? "dash-btn" : "dash-btn-quiet"}>{a.label}</WaitLink>
      ))}
    />
  );
}

export function OverviewHeadSkeleton() {
  return (
    <div className="mb-7" role="status" aria-label="Übersicht lädt">
      <Bone className="h-8 w-64 max-w-full" />
      <Bone className="mt-2.5 h-4 w-44" />
    </div>
  );
}

/** Zuerst die Kennzahlen, dann links was zu tun ist und rechts, wie es läuft. */
export function OverviewGrid({ kpis, main, side }: { kpis: ReactNode; main: ReactNode; side: ReactNode }) {
  return (
    <div className="flex flex-col gap-5">
      <KpiStrip>{kpis}</KpiStrip>
      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_23rem]">
        <div className="flex min-w-0 flex-col gap-5">{main}</div>
        <div className="grid min-w-0 items-start gap-5 md:grid-cols-2 xl:grid-cols-1">{side}</div>
      </div>
    </div>
  );
}
