"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { NoMatch, SearchField } from "@/components/dashboard/ui/ListTools";
import { Empty } from "@/components/dashboard/ui/Page";
import WaitLink from "@/components/dashboard/ui/WaitLink";
import { fmtDuration, type MemberRow } from "@/lib/bot-types";
import { num } from "@/lib/dashboard/format";

// Grosse Server haben hunderte Mitglieder: nur einen Teil zeichnen, der Rest kommt auf Wunsch.
const STEP = 50;

export default function MemberTable({ members, rankType, guildId }: { members: MemberRow[]; rankType: "voice" | "text" | null; guildId: string }) {
  const [search, setSearch] = useState("");
  const [shown, setShown] = useState(STEP);
  const q = useDeferredValue(search).trim().toLowerCase();
  const rows = useMemo(() => (q ? members.filter((m) => m.name.toLowerCase().includes(q) || m.id.includes(q)) : members), [members, q]);

  if (!members.length) return <Empty title="Noch keine Mitglieder">Der Bot kennt auf diesem Server noch niemanden.</Empty>;

  return (
    <div className="dash-in dash-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
        <SearchField
          id="member-search"
          label="Name oder ID suchen"
          value={search}
          onChange={(v) => {
            setSearch(v);
            setShown(STEP);
          }}
        />
        <p className="dash-help nums" aria-live="polite">
          {rows.length === members.length ? `${num(members.length)} Mitglieder` : `${num(rows.length)} von ${num(members.length)}`}, sortiert nach{" "}
          {rankType === "voice" ? "Voice-Zeit" : "XP"}
        </p>
      </div>

      {rows.length === 0 ? (
        <NoMatch onReset={() => setSearch("")} />
      ) : (
        <table className="dash-table">
          <thead>
            <tr>
              <th scope="col">Mitglied</th>
              <th scope="col" className="max-sm:hidden">Level</th>
              <th scope="col">XP</th>
              <th scope="col" className="max-sm:hidden">Voice</th>
              <th scope="col" className="max-md:hidden">Rang</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, shown).map((m) => (
              <tr key={m.id}>
                <td className="w-1/2">
                  <WaitLink href={`/dashboard/bot/mitglieder/${m.id}?g=${guildId}`} wait className="flex min-h-9 items-center gap-3 underline-offset-4 hover:underline active:opacity-70">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.avatar} alt="" width={28} height={28} loading="lazy" decoding="async" className="h-7 w-7 shrink-0 rounded-full bg-raised object-cover" />
                    <span className="break-words">{m.name}</span>
                  </WaitLink>
                </td>
                <td className="nums max-sm:hidden">{m.level}</td>
                <td className="nums">{num(m.xp)}</td>
                <td className="nums whitespace-nowrap max-sm:hidden">{fmtDuration(m.seconds)}</td>
                <td className="max-md:hidden">{m.rank ?? <span className="text-muted">Keiner</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {rows.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + STEP * 2)} className="dash-btn-quiet m-5">
          Weitere anzeigen ({num(rows.length - shown)})
        </button>
      )}
    </div>
  );
}
