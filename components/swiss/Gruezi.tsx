"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import SwissFlag from "@/components/swiss/SwissFlag";

const KEY = "aracle-gruezi";
const STAY = 14_000;

// Zwei leise Glockentöne, direkt im Browser erzeugt (keine Audiodatei)
function ping() {
  try {
    const ctx = new AudioContext();
    [[880, 0], [1318.5, 0.11]].forEach(([freq, at]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + at;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.05, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1);
    });
    window.setTimeout(() => ctx.close(), 1600);
  } catch {
    // Kein Ton möglich: der Gruss kommt auch ohne
  }
}

// Wo andere Seiten nach Cookies fragen, grüssen wir. Kommt einmal pro Browser und geht
// nach einer Weile von selbst. Browser spielen Töne erst nach einer Eingabe ab, darum
// klingt der Ping nur, wenn schon einmal geklickt oder getippt wurde. Der Gruss wartet, bis
// der Kopf der Seite vorbei ist, sonst läge er dort auf Titel und Knöpfen.
export default function Gruezi() {
  const pathname = usePathname();
  const [state, setState] = useState<"off" | "in" | "out">("off");
  const hold = useRef(false);
  // Auf Zelda DE liegt am Handy schon die Beitreten-Leiste am unteren Rand
  const skip = pathname.startsWith("/zelda-de");

  useEffect(() => {
    if (skip) return;
    try {
      if (localStorage.getItem(KEY)) return;
    } catch {
      return; // Speicher gesperrt: lieber gar nicht zeigen als jedes Mal
    }
    let timer = 0;
    const off = () => {
      window.clearTimeout(timer);
      removeEventListener("scroll", check);
    };
    const show = () => {
      off();
      try {
        localStorage.setItem(KEY, "1");
      } catch {}
      setState("in");
      if (navigator.userActivation?.hasBeenActive) ping();
    };
    function check() {
      const room = document.documentElement.scrollHeight - innerHeight;
      if (scrollY < Math.min(innerHeight * 0.75, room * 0.6)) return;
      removeEventListener("scroll", check);
      timer = window.setTimeout(show, 700);
    }
    // Erst nach einem Moment hinhören, damit nichts mitten ins Laden platzt
    timer = window.setTimeout(() => {
      addEventListener("scroll", check, { passive: true });
      check();
    }, 2000);
    return off;
  }, [skip, pathname]);

  // Geht von selbst, wartet aber, solange jemand darauf zeigt
  useEffect(() => {
    if (state === "out") {
      const t = window.setTimeout(() => setState("off"), 400);
      return () => window.clearTimeout(t);
    }
    if (state !== "in") return;
    let left = STAY;
    const id = window.setInterval(() => {
      if (!hold.current && !document.hidden) left -= 500;
      if (left <= 0) setState("out");
    }, 500);
    return () => window.clearInterval(id);
  }, [state]);

  if (skip || state === "off") return null;
  return (
    <aside
      role="status"
      data-state={state}
      onPointerEnter={() => { hold.current = true; }}
      onPointerLeave={() => { hold.current = false; }}
      onKeyDown={(e) => { if (e.key === "Escape") setState("out"); }}
      className="gruezi fixed bottom-4 left-4 z-40 w-[min(23rem,calc(100vw-2rem))] rounded-[var(--radius)] p-5 pr-12"
    >
      <p className="flex items-center gap-3 font-[family-name:var(--font-display)] text-[1.375rem] font-bold leading-none tracking-[-0.03em]">
        <SwissFlag className="h-5 w-5" />
        <span lang="gsw">Grüezi!</span>
      </p>
      <p className="mt-3 text-[0.9375rem] leading-normal text-ink/85">
        Eigentlich bräuchte es diesen Hinweis gar nicht, wir sammeln nämlich keine Cookies.
        Aber bei uns ist es üblich, dass man sich grüsst.
      </p>
      <p className="mt-2 text-[0.9375rem] font-medium leading-normal">Schön, bist du da. Hab einen guten Tag!</p>
      <button type="button" onClick={() => setState("out")} aria-label="Gruss schliessen" className="gruezi-x">
        <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5" stroke="currentColor" strokeWidth="1.6" fill="none"><path d="M3 3l10 10M13 3 3 13" /></svg>
      </button>
    </aside>
  );
}
