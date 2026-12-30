"use client";

import Link, { useLinkStatus } from "next/link";
import { useState, type ComponentProps, type ReactNode } from "react";

// Link mit sofortiger Rückmeldung: ein Punkt pulsiert, solange die nächste Seite lädt.
// Vorgeladen wird erst beim Überfahren oder Fokussieren. Sonst löst eine Liste mit
// hundert Zeilen hundert Anfragen aus, und jede davon läuft durch die Anmeldeprüfung.

/** Muss innerhalb eines Links stehen. */
export function Wait({ className = "" }: { className?: string }) {
  const { pending } = useLinkStatus();
  return <span aria-hidden data-on={pending} className={`dash-wait ${className}`} />;
}

export default function WaitLink({
  children,
  wait = false,
  ...props
}: Omit<ComponentProps<typeof Link>, "prefetch" | "ref"> & {
  children: ReactNode;
  /** Punkt am Ende der Zeile zeigen */
  wait?: boolean;
}) {
  const [near, setNear] = useState(false);
  return (
    <Link {...props} prefetch={near ? null : false} onMouseEnter={() => setNear(true)} onFocus={() => setNear(true)} onTouchStart={() => setNear(true)}>
      {children}
      {wait && <Wait />}
    </Link>
  );
}
