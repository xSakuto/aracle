// Platzhalter beim Laden. Masse wie der spätere Inhalt, damit nichts springt.

export function Bone({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`dash-skeleton block ${className}`} />;
}

const WIDTHS = ["w-48", "w-36", "w-56", "w-40", "w-52"];

/** Zeilen wie .dash-row: Titel, Unterzeile, Wert rechts */
export function RowsSkeleton({ rows = 4, avatar = false }: { rows?: number; avatar?: boolean }) {
  return (
    <ul className="dash-rows" role="status" aria-label="Lädt">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i}>
          <span className="dash-row">
            {avatar && <Bone className="h-9 w-9 shrink-0 !rounded-full" />}
            <span className="min-w-0 flex-1">
              <Bone className={`h-3.5 max-w-full ${WIDTHS[i % WIDTHS.length]}`} />
              <Bone className="mt-2 h-3 w-28 max-w-full" />
            </span>
            <Bone className="h-3.5 w-16" />
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Ganze Liste mit Filterzeile, wie sie auf den Listenseiten steht */
export function ListSkeleton({ rows = 8, avatar = false }: { rows?: number; avatar?: boolean }) {
  return (
    <div className="dash-card">
      <div className="dash-toolbar">
        <div className="flex h-11 items-center"><Bone className="h-4 w-64 max-w-full" /></div>
        <div className="dash-toolbar-end"><Bone className="h-10 w-full sm:w-64" /></div>
      </div>
      <div className="px-5 py-1"><RowsSkeleton rows={rows} avatar={avatar} /></div>
    </div>
  );
}

/** Formular mit Beschriftung links und Feldern rechts */
export function FormSkeleton({ sections = 3 }: { sections?: number }) {
  return (
    <div role="status" aria-label="Lädt">
      {Array.from({ length: sections }, (_, i) => (
        <div key={i} className="grid gap-4 py-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
          <div className="lg:pt-5">
            <Bone className="h-4 w-28" />
            <Bone className="mt-3 h-3 w-44 max-w-full" />
          </div>
          <div className="dash-panel flex flex-col gap-6">
            {[0, 1].map((j) => (
              <div key={j}>
                <Bone className="h-3.5 w-24" />
                <Bone className="mt-3 h-10 w-full" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
