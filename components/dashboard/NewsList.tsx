"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { FilterTabs, NoMatch, SearchField, Toolbar } from "@/components/dashboard/ui/ListTools";
import { State } from "@/components/dashboard/ui/Page";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { TOPICS, topicOf } from "@/data/news";
import { dateTime } from "@/lib/dashboard/format";
import type { NewsState } from "@/lib/dashboard/types";

export interface NewsListRow {
  id: string;
  title: string;
  topic: string;
  template: string;
  state: NewsState;
  at: string;
  author: string | null;
}

const LABEL = { entwurf: "Entwurf", geplant: "Geplant", live: "Veröffentlicht" } as const;
const TONE = { entwurf: "muted", geplant: "glow", live: "aqua" } as const;

export default function NewsList({ rows }: { rows: NewsListRow[] }) {
  const [state, setState] = useState<NewsState | "alle">("alle");
  const [topic, setTopic] = useState("");
  const [search, setSearch] = useState("");
  const q = useDeferredValue(search).trim().toLowerCase();

  const list = useMemo(
    () =>
      rows.filter(
        (r) =>
          (state === "alle" || r.state === state) &&
          (!topic || r.topic === topic) &&
          (!q || r.title.toLowerCase().includes(q) || (r.author ?? "").toLowerCase().includes(q)),
      ),
    [rows, state, topic, q],
  );
  const n = (s: NewsState) => rows.filter((r) => r.state === s).length;

  return (
    <div className="dash-card">
      <Toolbar filter={<FilterTabs
        label="Nach Stand filtern"
        value={state}
        onChange={setState}
        options={[
          { key: "alle", label: "Alle", count: rows.length },
          { key: "live", label: "Veröffentlicht", count: n("live") },
          { key: "geplant", label: "Geplant", count: n("geplant") },
          { key: "entwurf", label: "Entwürfe", count: n("entwurf") },
        ]}
      />}>
        <SearchField id="news-search" label="Titel oder Autor suchen" value={search} onChange={setSearch} />
        <div className="w-full sm:w-48">
          <label htmlFor="news-topic" className="sr-only">Thema</label>
          <select id="news-topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="dash-input">
            <option value="">Alle Themen</option>
            {TOPICS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </div>
      </Toolbar>
      {list.length === 0 ? (
        <NoMatch
          onReset={() => {
            setState("alle");
            setTopic("");
            setSearch("");
          }}
        />
      ) : (
        <div style={{ ["--cols" as string]: "minmax(0,1fr) 7rem 9rem 10.5rem 8.5rem 0.375rem" }}>
          <div aria-hidden className="dash-list-head">
            <span>Titel</span><span>Thema</span><span>Autor</span><span>Datum</span><span>Stand</span>
          </div>
          <ul className="dash-rows">
            {list.map((r) => (
              <li key={r.id}>
                <WaitLink href={`/dashboard/news/${r.id}`} wait className="dash-line">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{r.title}</span>
                    <span className="dash-sub nums mt-0.5 block truncate text-sm text-muted">{topicOf(r.topic).label}, {dateTime(r.at)}</span>
                  </span>
                  <span className="dash-cell text-sm text-muted">{topicOf(r.topic).label}</span>
                  <span className="dash-cell text-sm text-muted">{r.author ?? "Unbekannt"}</span>
                  <span className="dash-cell nums text-sm text-muted">{dateTime(r.at)}</span>
                  <span className="shrink-0"><State tone={TONE[r.state]}>{LABEL[r.state]}</State></span>
                </WaitLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
