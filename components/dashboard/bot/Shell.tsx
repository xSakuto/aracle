import { Suspense, type ReactNode } from "react";
import { Notice, PageHead, Problem } from "@/components/dashboard/ui/Page";
import { Bone, ListSkeleton, RowsSkeleton } from "@/components/dashboard/ui/Skeleton";

// Rahmen der Bot-Seiten. Kopf und Reiter stehen sofort, der Inhalt kommt nach,
// sobald der Bot antwortet.

export const BOT_HEADS = {
  overview: { title: "Discord-Bot", help: "Statistiken, Ranglisten und Aktionen für die Discord-Server." },
  members: { title: "Discord-Mitglieder", help: "XP, Voice-Zeit, Ränge und Rollen der Mitglieder." },
  member: { title: "Mitglied verwalten", help: "Jede Änderung wirkt sofort auf dem Discord-Server." },
  moderation: { title: "Moderation", help: "Tickets sowie Bans, Kicks und Timeouts mit Moderator, Grund und Zeit." },
};
type Head = { title: string; help: string; back?: { href: string; label: string } };

/** Der Bot antwortet nicht, oder er ist auf keinem Server. */
export function BotDown({ message }: { message: string }) {
  return (
    <Problem title="Keine Verbindung zum Bot">
      {message} Die Bots selbst laufen auf dem Server weiter. Hier fehlt nur die Verbindung vom Dashboard zur
      Schnittstelle unter <code>bot.aracle.ch</code>.
    </Problem>
  );
}

const NavSkeleton = () => <div className="dash-tabs mb-7 h-[2.8125rem] items-center"><Bone className="h-4 w-64" /></div>;

export function BotShell({
  head,
  nav,
  flash,
  reloadKey,
  skeleton,
  children,
}: {
  head: Head;
  nav: ReactNode;
  flash?: { ok?: string; fehler?: string };
  /** Wechselt er, erscheint wieder das Gerüst statt der alten Daten */
  reloadKey: string;
  skeleton: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <PageHead {...head} />
      <Suspense fallback={<NavSkeleton />}>{nav}</Suspense>
      {flash?.fehler ? <Notice tone="error">{flash.fehler}</Notice> : flash?.ok ? <Notice>{flash.ok}</Notice> : null}
      <Suspense key={reloadKey} fallback={skeleton}>{children}</Suspense>
    </>
  );
}

/** Dasselbe Bild, solange noch nicht einmal die Seite da ist (loading.tsx) */
export function BotLoading({ head, children }: { head: Head; children: ReactNode }) {
  return (
    <>
      <PageHead {...head} />
      <NavSkeleton />
      {children}
    </>
  );
}

export function StatsSkeleton({ n = 6 }: { n?: number }) {
  return (
    <div className="dash-kpis" data-n={n}>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="dash-kpi">
          <Bone className="h-3.5 w-20" />
          <Bone className="mt-2 h-8 w-24" />
        </div>
      ))}
    </div>
  );
}

export function BotOverviewSkeleton() {
  return (
    <div role="status" aria-label="Bot-Daten werden geladen">
      <StatsSkeleton />
      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        {["Top XP", "Top Voice"].map((t) => (
          <div key={t} className="dash-block">
            <div className="dash-block-head"><p className="dash-h2">{t}</p></div>
            <div className="dash-block-body"><RowsSkeleton rows={6} avatar /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BotListSkeleton({ rows = 10, avatar = true }: { rows?: number; avatar?: boolean }) {
  return (
    <div role="status" aria-label="Bot-Daten werden geladen">
      <ListSkeleton rows={rows} avatar={avatar} />
    </div>
  );
}
