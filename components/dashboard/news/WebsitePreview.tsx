"use client";

import { memo } from "react";
import PagePreview from "@/components/dashboard/ui/PagePreview";
import Article from "@/components/news/Article";

export default memo(function WebsitePreview(props: React.ComponentProps<typeof Article>) {
  return <PagePreview><Article {...props} /></PagePreview>;
});
