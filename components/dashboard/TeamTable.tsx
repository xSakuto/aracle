"use client";

import { useDeferredValue, useMemo, useState } from "react";
import Avatar from "@/components/dashboard/ui/Avatar";
import { FilterTabs, NoMatch, SearchField, Toolbar } from "@/components/dashboard/ui/ListTools";
import { State } from "@/components/dashboard/ui/Page";
import WaitLink from "@/components/dashboard/ui/WaitLink";

export interface TeamRow {
  id: string;
  name: string;
  role: string;
  admin: boolean;
  photo: string | null;
  accent: string;
  projects: string[];
  rights: string[];
  login: "aktiv" | "eingeladen" | "ohne";
  /** Fertig formatiert, leer wenn noch nie eingeloggt */
  lastLogin: string;
  website: "sichtbar" | "projektseiten" | "versteckt";
}

type Filter = "alle" | "sichtbar" | "versteckt" | "login";
const TESTS: Record<Filter, (r: TeamRow) => boolean> = {
  alle: () => true,
  sichtbar: (r) => r.website !== "versteckt",
  versteckt: (r) => r.website === "versteckt",
  login: (r) => r.login !== "aktiv",
};

const LOGIN = { aktiv: "Aktiv", eingeladen: "Eingeladen", ohne: "Keine E-Mail" } as const;
const SITE = { sichtbar: "Sichtbar", projektseiten: "Nur Projektseiten", versteckt: "Versteckt" } as const;

export default function TeamTable({ rows }: { rows: TeamRow[] }) {
  const [filter, setFilter] = useState<Filter>("alle");
  const [search, setSearch] = useState("");
  const q = useDeferredValue(search).trim().toLowerCase();
  const list = useMemo(
    () => rows.filter((r) => TESTS[filter](r) && (!q || [r.name, r.role, ...r.projects, ...r.rights].some((t) => t.toLowerCase().includes(q)))),
    [rows, filter, q],
  );
  const n = (f: Filter) => rows.filter(TESTS[f]).length;

  return (
    <div className="dash-card">
      <Toolbar filter={<FilterTabs
        label="Team filtern"
        value={filter}
        onChange={setFilter}
        options={[
          { key: "alle", label: "Alle", count: n("alle") },
          { key: "sichtbar", label: "Sichtbar", count: n("sichtbar") },
          { key: "versteckt", label: "Versteckt", count: n("versteckt") },
          { key: "login", label: "Ohne Login", count: n("login") },
        ]}
      />}>
        <SearchField id="team-search" label="Name, Rolle oder Projekt" value={search} onChange={setSearch} />
      </Toolbar>
      {list.length === 0 ? (
        <NoMatch
          onReset={() => {
            setFilter("alle");
            setSearch("");
          }}
        />
      ) : (
        <table className="dash-table">
          <thead>
            <tr>
              <th scope="col">Person</th>
              <th scope="col" className="max-lg:hidden">Projekte</th>
              <th scope="col" className="max-xl:hidden">Rechte</th>
              <th scope="col" className="max-md:hidden">Login</th>
              <th scope="col">Website</th>
            </tr>
          </thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.id}>
                <td>
                  <WaitLink href={`/dashboard/team/${m.id}`} wait className="group flex min-h-11 items-center gap-3 active:opacity-70">
                    <Avatar name={m.name} photo={m.photo} accent={m.accent} />
                    <span className="min-w-0">
                      <span className="block underline-offset-4 group-hover:underline">
                        {m.name}
                        {m.admin && <span className="ml-2 text-sm text-muted">Admin</span>}
                      </span>
                      <span className="block text-sm text-muted">{m.role || "Ohne Rolle"}</span>
                    </span>
                  </WaitLink>
                </td>
                <td className="max-lg:hidden">{m.projects.join(", ") || <span className="text-muted">Keine</span>}</td>
                <td className="max-xl:hidden">{m.admin ? "Vollzugriff" : m.rights.join(", ") || <span className="text-muted">Keine</span>}</td>
                <td className="max-md:hidden">
                  <span className={m.login === "aktiv" ? "" : "text-muted"}>{LOGIN[m.login]}</span>
                  {m.login === "aktiv" && <span className="nums block text-sm text-muted">{m.lastLogin ? `Zuletzt ${m.lastLogin}` : "Noch nie eingeloggt"}</span>}
                </td>
                <td><State tone={m.website === "versteckt" ? "muted" : "aqua"}>{SITE[m.website]}</State></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
