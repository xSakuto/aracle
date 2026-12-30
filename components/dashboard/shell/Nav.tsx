"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import NavLink from "@/components/dashboard/shell/NavLink";
import Icon from "@/components/dashboard/ui/Icon";
import { Bone } from "@/components/dashboard/ui/Skeleton";
import { isActive, type NavGroup } from "@/lib/dashboard/nav";

/** Gruppierte Navigation. `badges` ordnet einer Adresse einen Zähler zu, er darf nachladen. */
export default function Nav({
  groups,
  badges = {},
  current,
  loading = false,
}: {
  groups: NavGroup[];
  badges?: Record<string, ReactNode>;
  /** Nur für die Vorschau: Adresse statt der echten */
  current?: string;
  /** Rechte sind noch unterwegs: Platz für weitere Gruppen */
  loading?: boolean;
}) {
  const pathname = usePathname();
  const at = current ?? pathname;
  return (
    <div className="flex flex-col gap-7">
      {groups.map((g) => (
        <div key={g.label || "allgemein"}>
          {g.label && <p className="mb-1.5 px-6 text-[0.8125rem] text-muted">{g.label}</p>}
          <ul className="flex flex-col gap-0.5">
            {g.items.map((it) => (
              <li key={it.href}>
                <NavLink href={it.href} current={isActive(at, it.href)}>
                  {it.icon && <Icon name={it.icon} />}
                  <span className="flex-1">{it.label}</span>
                  {badges[it.href]}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {loading && (
        <div aria-hidden className="flex flex-col gap-5 px-6">
          <Bone className="h-3 w-24" />
          <Bone className="h-3.5 w-20" />
          <Bone className="h-3.5 w-28" />
          <Bone className="h-3.5 w-24" />
        </div>
      )}
    </div>
  );
}

export function Badge({ n, label }: { n: number; label: string }) {
  if (n <= 0) return null;
  return (
    <span className="dash-in nums dash-count">
      {n > 99 ? "99+" : n}
      <span className="sr-only"> {label}</span>
    </span>
  );
}
