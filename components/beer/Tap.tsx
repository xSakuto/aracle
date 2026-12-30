"use client";

import { useEffect, useRef, useState } from "react";

// Zapfen wie im Spiel: Hahn aufdrehen, Krug füllen. Zu weit offen gibt Schaum, und was
// überläuft, landet als Pfütze am Boden. Gefüllt wird per transform, gezählt per rAF.
const FULL = 100;

type Phase = "idle" | "pouring" | "done";

export default function Tap() {
  const [open, setOpen] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [msg, setMsg] = useState("Dreh den Hahn auf.");
  const flow = useRef(0);
  const sim = useRef({ beer: 0, foam: 0, spill: 0 });
  const beerEl = useRef<SVGRectElement>(null);
  const foamEl = useRef<SVGRectElement>(null);
  const crown = useRef<SVGGElement>(null);
  const jet = useRef<SVGRectElement>(null);
  const puddle = useRef<SVGEllipseElement>(null);

  const draw = () => {
    const { beer, foam, spill } = sim.current;
    beerEl.current?.setAttribute("transform", `translate(0 ${(200 * (1 - beer / FULL)).toFixed(1)})`);
    const top = 200 * (1 - beer / FULL);
    foamEl.current?.setAttribute("transform", `translate(0 ${top.toFixed(1)}) scale(1 ${(foam / 20).toFixed(3)})`);
    // Die Schaumkrone behält ihre Form und taucht bei wenig Schaum hinter das Bier ab
    crown.current?.setAttribute("transform", `translate(0 ${(top + 24 - Math.min(24, foam * 4) - foam * 1.9).toFixed(1)})`);
    jet.current?.setAttribute("transform", `scale(${(flow.current / 100).toFixed(2)} 1)`);
    puddle.current?.setAttribute("transform", `scale(${Math.min(1, spill / 14).toFixed(2)})`);
  };

  useEffect(() => {
    if (phase !== "pouring") return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = sim.current;
      const f = flow.current / 100;
      const wild = Math.max(0, f - 0.55) * 2.2; // ab gut der Hälfte schäumt es
      s.beer += f * 26 * (1 - wild * 0.55) * dt;
      s.foam += (f * 2.4 + wild * 24) * dt;
      s.foam = Math.max(0, s.foam - (0.5 + s.foam * 0.07) * dt);
      const over = s.beer + s.foam - FULL;
      if (over > 0) {
        s.foam = Math.max(0, s.foam - over);
        s.spill += over;
      }
      draw();
      if (s.spill > 14) return finish("Pfütze. Jemand muss aufwischen, dafür gibt es zwei Münzen Trinkgeld.");
      if (s.beer > 74 && f === 0) return finish(s.foam > 22 ? "Mehr Schaum als Bier. Nicht so weit aufdrehen." : s.foam < 3 ? "Voll, aber ohne Krone. Zählt trotzdem." : "Sauber gezapft. Prost!");
      if (s.beer >= 97) return finish(s.spill > 5 ? "Voll, und der Boden auch." : "Randvoll. Bitte nicht wackeln.");
      raf = requestAnimationFrame(tick);
    };
    const finish = (text: string) => {
      flow.current = 0;
      setOpen(0);
      setMsg(text);
      setPhase("done");
      draw();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  const turn = (v: number) => {
    if (phase === "done") return;
    setOpen(v);
    flow.current = v;
    if (v > 0 && phase === "idle") setPhase("pouring");
    setMsg(v === 0 ? "Zu. Der Schaum setzt sich." : v > 55 ? "Das schäumt!" : v < 15 ? "Alle schauen dir beim Warten zu." : "Läuft.");
  };
  const reset = () => {
    sim.current = { beer: 0, foam: 0, spill: 0 };
    flow.current = 0;
    setOpen(0);
    setPhase("idle");
    setMsg("Dreh den Hahn auf.");
    draw();
  };

  return (
    <div className="tap">
      <svg viewBox="0 0 360 400" aria-hidden className="mx-auto block h-auto w-full max-w-[24rem]">
        <defs>
          <clipPath id="mug"><path d="M92 150h148l-8 190a12 12 0 0 1-12 12H112a12 12 0 0 1-12-12z" /></clipPath>
          <linearGradient id="bier" x1="0" x2="1"><stop stopColor="#c8741a" /><stop offset="0.45" stopColor="#f0a83c" /><stop offset="1" stopColor="#b8640f" /></linearGradient>
        </defs>
        <g transform="translate(170 372)"><ellipse ref={puddle} rx="150" ry="14" fill="#c8741a" opacity="0.75" transform="scale(0)" /></g>
        {/* Hahn: der Griff kippt mit dem Regler */}
        <path d="M168 0v52M168 52v26a10 10 0 0 0 10 10" stroke="#8d5a2b" strokeWidth="20" fill="none" strokeLinecap="round" />
        <rect x="156" y="82" width="24" height="26" rx="3" fill="#b07a3e" />
        <g style={{ transform: `rotate(${-open * 0.55}deg)`, transformOrigin: "190px 46px" }}>
          <path d="M190 46h22" stroke="#b07a3e" strokeWidth="10" />
          <rect x="206" y="-22" width="22" height="74" rx="9" fill="#5c2f12" />
        </g>
        <g transform="translate(168 108)"><rect ref={jet} x="-7" y="0" width="14" height="240" fill="#f0a83c" transform="scale(0 1)" /></g>
        <g clipPath="url(#mug)">
          <rect x="90" y="148" width="152" height="206" fill="rgb(255 240 214 / 0.07)" />
          <g transform="translate(0 154)">
            <g ref={crown} transform="translate(0 224)">
              {[96, 118, 142, 168, 192, 216, 238].map((x, i) => <circle key={x} cx={x} cy={(i % 2) * 3} r={13 + (i % 3) * 2} fill="#fff6e0" />)}
            </g>
            <rect ref={foamEl} x="84" y="-38" width="164" height="42" fill="#fff6e0" transform="translate(0 200) scale(1 0)" />
          </g>
          <rect ref={beerEl} x="84" y="152" width="164" height="210" fill="url(#bier)" transform="translate(0 200)" />
        </g>
        <path d="M92 150h148l-8 190a12 12 0 0 1-12 12H112a12 12 0 0 1-12-12z" fill="none" stroke="rgb(255 236 200 / 0.75)" strokeWidth="5" strokeLinejoin="round" />
        <path d="M238 182h26a22 22 0 0 1 22 24l-5 66a22 22 0 0 1-22 20h-24" fill="none" stroke="rgb(255 236 200 / 0.75)" strokeWidth="11" />
        {/* Wackelaugen, wie alle hier */}
        <g transform="translate(132 236)"><circle r="17" fill="#fff" /><circle r="8" cx={open * 0.05} cy={3 - open * 0.09} fill="#1c0f03" /></g>
        <g transform="translate(196 236)"><circle r="17" fill="#fff" /><circle r="8" cx={open * 0.05} cy={3 - open * 0.09} fill="#1c0f03" /></g>
      </svg>

      <label className="mt-6 block text-center font-medium" htmlFor="zapfhahn">Zapfhahn</label>
      <input
        id="zapfhahn"
        type="range"
        min={0}
        max={100}
        value={open}
        disabled={phase === "done"}
        onChange={(e) => turn(Number(e.target.value))}
        className="tap-range"
      />
      <p role="status" className="mt-3 min-h-[3.25rem] text-center text-ink/85">{msg}</p>
      <div className="flex min-h-11 justify-center">
        {phase === "done" && <button type="button" onClick={reset} className="btn-quiet">Nochmals zapfen</button>}
      </div>
    </div>
  );
}
