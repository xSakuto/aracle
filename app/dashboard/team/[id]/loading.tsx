import { Bone, FormSkeleton } from "@/components/dashboard/ui/Skeleton";
import WaitLink from "@/components/dashboard/ui/WaitLink";

export default function MemberLoading() {
  return (
    <>
      <div className="mb-10">
        <WaitLink href="/dashboard/team" className="dash-link mb-4 inline-flex min-h-8 items-center gap-2 text-sm">
          <span aria-hidden>←</span> Team
        </WaitLink>
        <Bone className="h-[2.375rem] w-56 max-w-full" />
      </div>
      <FormSkeleton sections={3} />
    </>
  );
}
