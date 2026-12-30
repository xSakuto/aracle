import { AttentionSkeleton } from "@/components/dashboard/overview/Attention";
import { KpiSkeleton } from "@/components/dashboard/overview/Kpis";
import { OverviewGrid, OverviewHeadSkeleton } from "@/components/dashboard/overview/Layout";
import { ChannelsSkeleton, PanelSkeleton, SlimSkeleton } from "@/components/dashboard/overview/Panels";

// Nur für die Übersicht. Jede Unterseite hat ihr eigenes Gerüst.
export default function OverviewLoading() {
  return (
    <>
      <OverviewHeadSkeleton />
      <OverviewGrid
        kpis={[0, 1, 2, 3].map((i) => <KpiSkeleton key={i} />)}
        main={
          <>
            <AttentionSkeleton />
            <PanelSkeleton title="News" rows={5} />
            <ChannelsSkeleton />
          </>
        }
        side={
          <>
            <SlimSkeleton title="Dienste" />
            <SlimSkeleton title="Game-Server" rows={6} />
            <PanelSkeleton title="Deine Projekte" />
          </>
        }
      />
    </>
  );
}
