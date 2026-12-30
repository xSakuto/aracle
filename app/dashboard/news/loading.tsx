import { PageHead } from "@/components/dashboard/ui/Page";
import { ListSkeleton } from "@/components/dashboard/ui/Skeleton";
import { HEAD } from "./head";

export default function NewsLoading() {
  return (
    <>
      <PageHead {...HEAD} action={<span aria-hidden className="dash-btn opacity-50">News schreiben</span>} />
      <ListSkeleton />
    </>
  );
}
