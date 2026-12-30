import { PageHead } from "@/components/dashboard/ui/Page";
import { FormSkeleton } from "@/components/dashboard/ui/Skeleton";
import { HEAD } from "./head";

export default function ProfileLoading() {
  return (
    <>
      <PageHead {...HEAD} />
      <FormSkeleton sections={3} />
    </>
  );
}
