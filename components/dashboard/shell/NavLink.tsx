"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useShell } from "@/components/dashboard/shell/Shell";
import { Wait } from "@/components/dashboard/ui/WaitLink";

// Link im Rahmen. Diese wenigen Ziele werden vorgeladen, damit ihr Gerüst beim Klick sofort da ist.
export default function NavLink({
  href,
  current = false,
  plain = false,
  className = "",
  children,
}: {
  href: string;
  current?: boolean;
  /** Ohne Ladepunkt und Menü-Optik, z. B. für das Logo */
  plain?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const { closeMenu } = useShell();
  return (
    <Link href={href} onClick={closeMenu} aria-current={current ? "page" : undefined} className={plain ? className : `dash-nav-link ${className}`}>
      {children}
      {!plain && <Wait className="order-1" />}
    </Link>
  );
}
