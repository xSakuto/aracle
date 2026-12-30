"use client";

import { useState } from "react";
import { youtubeId } from "@/data/news-article";

/** YouTube lädt erst nach dem Klick. Vorher geht nichts an Google. */
export function Video({ url, title, poster }: { url: string; title: string; poster: string }) {
  const [on, setOn] = useState(false);
  const id = youtubeId(url);
  if (!id) return null;
  return (
    <div className="art-video">
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title || "Video"}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setOn(true)} className="art-play">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {poster && <img src={poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
          {poster && <span aria-hidden className="absolute inset-0 bg-black/45" />}
          <span className="relative flex items-center gap-4">
            <span aria-hidden className="art-play-icon">
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor"><path d="M6 3.5v13l11-6.5z" /></svg>
            </span>
            <span className="min-w-0 text-left">
              <span className="block font-medium">{title || "Video abspielen"}</span>
              <span className="mt-0.5 block text-[0.8125rem] opacity-75">Beim Abspielen gehen Daten an YouTube.</span>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}

/** Zwei Bilder übereinander, der Schieber legt das zweite frei. */
export function Compare({ a, b, textA, textB }: { a: string; b: string; textA: string; textB: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="art-compare" style={{ ["--pos" as string]: `${pos}%` }}>
      {/* eslint-disable @next/next/no-img-element */}
      <img src={a} alt={textA || "Vorher"} loading="lazy" className="block h-auto w-full" />
      <img src={b} alt={textB || "Nachher"} loading="lazy" className="art-compare-b" />
      {/* eslint-enable @next/next/no-img-element */}
      <span aria-hidden className="art-compare-line" />
      <span className="art-chip left-3">{textA || "Vorher"}</span>
      <span className="art-chip right-3">{textB || "Nachher"}</span>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))} aria-label="Zwischen den Bildern schieben" />
    </div>
  );
}

export function CopyLink() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn-quiet"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(location.href.split("#")[0]);
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          // Ohne Zugriff auf die Zwischenablage bleibt die Adresszeile
        }
      }}
    >
      <span aria-live="polite">{done ? "Link kopiert" : "Link kopieren"}</span>
    </button>
  );
}
