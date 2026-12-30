"use client";

import { memo } from "react";
import PagePreview from "@/components/dashboard/ui/PagePreview";
import MemberProfile from "@/components/team/MemberProfile";

export default memo(function ProfilePreview(props: React.ComponentProps<typeof MemberProfile>) {
  return <PagePreview className="max-h-[calc(100svh-8rem)]"><MemberProfile {...props} /></PagePreview>;
});
