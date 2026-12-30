import { Bone, FormSkeleton } from "@/components/dashboard/ui/Skeleton";
import WaitLink from "@/components/dashboard/ui/WaitLink";

export default function ProjectLoading() {
  return (
    <>
      <div className="mb-10">
        <WaitLink href="/dashboard/projekte" className="dash-link mb-4 inline-flex min-h-8 items-center gap-2 text-sm">
          <span aria-hidden>←</span> Projekte
        </WaitLink>
        <Bone className="h-[2.375rem] w-64 max-w-full" />
      </div>
      <FormSkeleton sections={3} />
    </>
  );
}
