"use client";

import { useEffect, useState } from "react";
import { fetchGameServers, type GameServers } from "@/lib/gameservers";

// Zustand eines Servers mit Spielerzahl. Alle Anzeigen auf der Seite teilen sich eine Abfrage pro Minute.
let shared: { at: number; p: Promise<GameServers | null> } | null = null;
function load() {
  if (!shared || Date.now() - shared.at > 55_000) shared = { at: Date.now(), p: fetchGameServers({ cache: "no-store" }) };
  return shared.p;
}

export default function ServerLive({ id, initial }: { id: string; initial: GameServers | null }) {
  const [servers, setServers] = useState(initial);
  useEffect(() => {
    let alive = true;
    const tick = () => load().then((s) => alive && s && setServers(s));
    tick();
    const t = setInterval(tick, 60_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const s = servers?.[id];
  if (!s) return null;
  const on = s.state === "online";
  return (
    <span className="small inline-flex items-center gap-2 text-ink/85">
      <span aria-hidden className={`h-2 w-2 ${on ? "bg-[#3ddc84]" : "bg-muted"}`} />
      {on ? "Online" : "Offline"}
      {on && s.players && s.players.online > 0 && <span className="nums text-ink/70">{s.players.online} von {s.players.max} Plätzen belegt</span>}
    </span>
  );
}
