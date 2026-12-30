"use client";

import "@/components/project/projects.css";
import { useState, type ReactNode } from "react";

const STEP = 10;

// Filter nach Thema. Der erste sichtbare Beitrag steht immer gross.
export default function FeedFilter({ items, topics }: { items: { id: string; topic: string; node: ReactNode }[]; topics: { key: string; label: string }[] }) {
  const [topic, setTopic] = useState("");
  const [shown, setShown] = useState(STEP);
  const list = topic ? items.filter((i) => i.topic === topic) : items;

  return (
    <>
      {topics.length > 1 && (
        <div role="group" aria-label="Nach Thema filtern" className="-mx-[var(--margin)] mb-6 flex gap-7 overflow-x-auto px-[var(--margin)] [scrollbar-width:none]">
          {[{ key: "", label: "Alle" }, ...topics].map((t) => (
            <button
              key={t.key || "alle"}
              type="button"
              aria-pressed={topic === t.key}
              onClick={() => {
                setTopic(t.key);
                setShown(STEP);
              }}
              className="show-filter font-medium"
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
      <ol className="feed show-swap" key={topic}>
        {list.slice(0, shown).map((i, n) => (
          // Alte Links aus Discord zeigen auf /news#kennung
          <li key={i.id} id={i.id} className="min-w-0" style={{ ["--i" as string]: Math.min(n, 8) }}>{i.node}</li>
        ))}
      </ol>
      {list.length > shown && (
        <button type="button" onClick={() => setShown((s) => s + STEP - 1)} className="btn-quiet mt-14">
          Weitere News anzeigen
        </button>
      )}
    </>
  );
}
