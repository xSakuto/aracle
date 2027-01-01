import { PageHead } from "@/components/dashboard/ui/Page";
import { ListSkeleton } from "@/components/dashboard/ui/Skeleton";
import { HEAD } from "./head";

export default function MembersLoading() {
  return (
    <>
      <PageHead {...HEAD} />
      <ListSkeleton avatar />
    </>
  );
}
