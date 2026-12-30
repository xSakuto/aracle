"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { FilterTabs, NoMatch, SearchField, Toolbar } from "@/components/dashboard/ui/ListTools";
import { State } from "@/components/dashboard/ui/Page";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { count, date } from "@/lib/dashboard/format";

export interface ProjectListRow {
  slug: string;
  title: string;
  category: string;
  status: string;
  mark: string | null;
  hidden: boolean;
  mine: boolean;
  updates: number;
  editedAt: string | null;
}

type Filter = "alle" | "meine" | "aktiv" | "versteckt";

export default function ProjectList({ rows }: { rows: ProjectListRow[] }) {
  const [filter, setFilter] = useState<Filter>("alle");
  const [search, setSearch] = useState("");
  const q = useDeferredValue(search).trim().toLowerCase();

  const tests: Record<Filter, (r: ProjectListRow) => boolean> = {
    alle: () => true,
    meine: (r) => r.mine,
    aktiv: (r) => r.status === "Aktiv",
    versteckt: (r) => r.hidden,
  };
  const list = useMemo(
    () => rows.filter((r) => tests[filter](r) && (!q || `${r.title} ${r.category}`.toLowerCase().includes(q))),
    [rows, filter, q], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const n = (f: Filter) => rows.filter(tests[f]).length;

  return (
    <div className="dash-card">
      {rows.length > 6 && (
        <Toolbar filter={<FilterTabs
            label="Projekte filtern"
            value={filter}
            onChange={setFilter}
            options={[
              { key: "alle", label: "Alle", count: n("alle") },
              { key: "meine", label: "Meine", count: n("meine") },
              { key: "aktiv", label: "Aktiv", count: n("aktiv") },
              { key: "versteckt", label: "Versteckt", count: n("versteckt") },
            ]}
          />}>
            <SearchField id="project-search" label="Projekt suchen" value={search} onChange={setSearch} />
        </Toolbar>
      )}
      {list.length === 0 ? (
        <NoMatch
          onReset={() => {
            setFilter("alle");
            setSearch("");
          }}
        />
      ) : (
        <div style={{ ["--cols" as string]: "2.25rem minmax(0,1fr) minmax(0,14rem) 6rem 8rem 13rem 0.375rem" }}>
          <div aria-hidden className="dash-list-head">
            <span /><span>Projekt</span><span>Art</span><span>Changelog</span><span>Bearbeitet</span><span>Stand</span>
          </div>
          <ul className="dash-rows">
            {list.map((p) => (
              <li key={p.slug}>
                <WaitLink href={`/dashboard/projekte/${p.slug}`} wait className="dash-line">
                  <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-[var(--radius)] bg-raised">
                    {p.mark ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.mark} alt="" width={36} height={36} loading="lazy" decoding="async" className="max-h-6 max-w-6 bg-transparent object-contain" />
                    ) : (
                      <span className="text-[0.8125rem] text-muted">{p.title.slice(0, 2)}</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{p.title}</span>
                    <span className="dash-sub mt-0.5 block truncate text-sm text-muted">{p.category}</span>
                  </span>
                  <span className="dash-cell text-sm text-muted">{p.category}</span>
                  <span className="dash-cell nums text-sm text-muted">{count(p.updates, "Eintrag", "Einträge")}</span>
                  <span className="dash-cell nums text-sm text-muted">{p.editedAt ? date(p.editedAt) : "Noch nie"}</span>
                  <span className="flex shrink-0 gap-1.5">
                    <State tone={p.status === "Aktiv" ? "aqua" : "muted"}>{p.status}</State>
                    {p.hidden && <State tone="glow" className="max-sm:hidden">Versteckt</State>}
                  </span>
                </WaitLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
