import { PageHead } from "@/components/dashboard/ui/Page";
import { FormSkeleton } from "@/components/dashboard/ui/Skeleton";

export default function NewNewsLoading() {
  return (
    <>
      <PageHead title="News schreiben" back={{ href: "/dashboard/news", label: "News" }} />
      <FormSkeleton sections={3} />
    </>
  );
}
