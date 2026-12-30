import { PageHead } from "@/components/dashboard/ui/Page";
import { Bone } from "@/components/dashboard/ui/Skeleton";
import { HEAD } from "./head";

export default function InquiriesLoading() {
  return (
    <>
      <PageHead {...HEAD} />
      <div role="status" aria-label="Anfragen werden geladen">
        <div className="dash-card">
          <div className="dash-toolbar !border-b-0">
            <div className="flex h-11 items-center"><Bone className="h-4 w-40" /></div>
            <div className="dash-toolbar-end">
              <Bone className="h-10 w-full sm:w-72" />
              <Bone className="h-10 w-[calc(50%-0.25rem)] sm:w-44" />
              <Bone className="h-10 w-[calc(50%-0.25rem)] sm:w-44" />
            </div>
          </div>
        </div>
        <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
          {["Inbox", "In Bearbeitung"].map((title) => (
            <div key={title} className="dash-block">
              <div className="dash-block-head"><p className="dash-h2">{title}</p></div>
              <div className="flex flex-col gap-3 p-4">
                <Bone className="h-52 w-full !rounded-[10px]" />
                <Bone className="h-52 w-full !rounded-[10px]" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
