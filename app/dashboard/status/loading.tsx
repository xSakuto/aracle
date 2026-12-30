import { PageHead } from "@/components/dashboard/ui/Page";
import { RowsSkeleton } from "@/components/dashboard/ui/Skeleton";
import { HEAD } from "./head";

export default function StatusLoading() {
  return (
    <>
      <PageHead {...HEAD} />
      <div className="flex flex-col gap-5">
        {["Zu prüfen", "Alarm-Kanäle", "Entschieden"].map((title) => (
          <div key={title} className="dash-block">
            <div className="dash-block-head"><p className="dash-h2">{title}</p></div>
            <div className="dash-block-body"><RowsSkeleton rows={3} /></div>
          </div>
        ))}
      </div>
    </>
  );
}
