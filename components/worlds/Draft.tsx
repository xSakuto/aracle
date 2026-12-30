"use client";

import { useEffect, useRef } from "react";

// Vom Entwurf zum fertigen Modell: links steht das Drahtgitter im Glarner Tal, rechts das
// fertige Bild. Der Griff in der Mitte lässt sich ziehen oder mit den Pfeiltasten bewegen.
export default function Draft({ photo, wire, position = "50% 50%", label, children }: {
  photo: string;
  wire: string;
  position?: string;
  label: string;
  children: React.ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const touched = useRef(false);
  const set = (v: number) => root.current?.style.setProperty("--p", String(v));

  // Beim Laden fährt der Griff einmal von rechts in die Mitte
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = 0.96;
    const to = 0.46;
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      if (touched.current) return;
      start ||= now;
      const t = Math.min(1, Math.max(0, (now - start - 350) / 1500));
      const v = from + (to - from) * (1 - (1 - t) ** 4);
      set(v);
      if (input.current) input.current.value = String(v * 100);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={root} className="draft absolute inset-0 -z-10">
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={wire} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: position }} />
      <div aria-hidden className="draft-clip">
        <div className="draft-back">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo} alt="" fetchPriority="high" className="h-full w-full object-cover" style={{ objectPosition: position }} />
        </div>
      </div>
      <div aria-hidden className="draft-line" />
      <div aria-hidden className="world-shade absolute inset-0" />
      <input
        ref={input}
        type="range"
        min={0}
        max={100}
        step={0.1}
        defaultValue={46}
        aria-label={label}
        className="draft-range"
        onInput={(e) => { touched.current = true; set(Number(e.currentTarget.value) / 100); }}
      />
    </div>
  );
}
