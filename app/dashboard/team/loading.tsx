import { PageHead } from "@/components/dashboard/ui/Page";
import { ListSkeleton } from "@/components/dashboard/ui/Skeleton";

export default function TeamLoading() {
  return (
    <>
      <PageHead title="Team" help="Profile werden geladen." action={<span aria-hidden className="dash-btn opacity-50">Neues Mitglied</span>} />
      <ListSkeleton avatar />
    </>
  );
}
