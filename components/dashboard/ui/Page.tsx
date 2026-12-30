import type { ReactNode } from "react";
import Icon from "@/components/dashboard/ui/Icon";
import WaitLink from "@/components/dashboard/ui/WaitLink";

// Bausteine, aus denen jede Seite im Team-Bereich besteht. Gleicher Kopf, gleiche Abstände.

export function PageHead({
  title,
  help,
  back,
  action,
  children,
}: {
  title: string;
  /** Ein Satz: was diese Seite tut */
  help?: ReactNode;
  back?: { href: string; label: string };
  /** Hauptaktion rechts */
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-7">
      {back && (
        <WaitLink href={back.href} className="dash-link mb-4 inline-flex min-h-8 items-center gap-2 text-sm">
          <span aria-hidden>←</span> {back.label}
        </WaitLink>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div className="min-w-0 max-w-[44rem]">
          <h1 className="font-display text-[clamp(1.5rem,1.35rem+0.6vw,1.875rem)] font-bold leading-[1.15] tracking-[-0.03em]">{title}</h1>
          {help && <p className="mt-1.5 text-muted">{help}</p>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
      </div>
      {children}
    </header>
  );
}

/** Abschnitt als Fläche: Kopfzeile mit Titel und optionalem Link rechts, darunter der Inhalt. */
export function Block({
  title,
  note,
  link,
  id,
  className = "",
  children,
}: {
  title: string;
  note?: ReactNode;
  link?: { href: string; label: string };
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`dash-block scroll-mt-20 ${className}`}>
      <div className="dash-block-head">
        <h2 className="dash-h2 min-w-0 truncate">
          {title}
          {note != null && <span className="nums ml-2.5 font-normal text-muted">{note}</span>}
        </h2>
        {link && (
          <WaitLink href={link.href} className="dash-link inline-flex min-h-8 shrink-0 items-center gap-1 text-sm">
            {link.label}
            <Icon name="chevron" className="h-3.5 w-3.5" />
          </WaitLink>
        )}
      </div>
      <div className="dash-block-body">{children}</div>
    </section>
  );
}

/** Nichts da. Sagt, warum, und was als Nächstes möglich ist. */
export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="dash-card px-5 py-10 text-center [&>p]:mx-auto">
      <p className="font-medium">{title}</p>
      {children && <p className="mt-1 max-w-[36rem] text-muted">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Etwas ging schief. */
export function Problem({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div role="alert" className="border-l-2 border-danger py-1 pl-4">
      <p className="font-medium">{title}</p>
      {children && <p className="mt-1 max-w-[40rem] text-muted">{children}</p>}
    </div>
  );
}

/** Rückmeldung nach einer Aktion */
export function Notice({ tone = "ok", children }: { tone?: "ok" | "error"; children: ReactNode }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={`mb-8 border-l-2 py-1 pl-4 ${tone === "error" ? "border-danger text-danger" : "border-aqua"}`}
    >
      {children}
    </p>
  );
}

const TONE = {
  aqua: "text-aqua",
  glow: "text-glow",
  danger: "text-danger",
  muted: "text-muted",
} as const;
export type Tone = keyof typeof TONE;

/** Zustand mit Punkt und Wort. Nie nur Farbe. */
export function State({ tone, children, className = "" }: { tone: Tone; children: ReactNode; className?: string }) {
  return (
    <span data-tone={tone} className={`dash-state ${className}`}>
      <span aria-hidden className={`dash-dot ${TONE[tone]}`} />
      {children}
    </span>
  );
}
