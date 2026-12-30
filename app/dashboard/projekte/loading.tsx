import { PageHead } from "@/components/dashboard/ui/Page";
import { ListSkeleton } from "@/components/dashboard/ui/Skeleton";

export default function ProjectsLoading() {
  return (
    <>
      <PageHead title="Projekte" help="Deine Projekte werden geladen." />
      <ListSkeleton avatar />
    </>
  );
}
