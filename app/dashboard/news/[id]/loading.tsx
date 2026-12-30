import { PageHead } from "@/components/dashboard/ui/Page";
import { FormSkeleton } from "@/components/dashboard/ui/Skeleton";

export default function EditNewsLoading() {
  return (
    <>
      <PageHead title="News bearbeiten" back={{ href: "/dashboard/news", label: "News" }} />
      <FormSkeleton sections={3} />
    </>
  );
}
