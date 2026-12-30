"use client";

import { Choice, ImageField, Panel } from "@/components/dashboard/news/fields";
import { Check } from "@/components/dashboard/ui/Form";
import { asHex, DESIGN, SWITCHES, type Article, type DesignKey, type SwitchKey } from "@/data/news-article";

// Erprobte Farben. Eigene gehen auch, die Webseite macht sie bei Bedarf lesbar.
const COLORS = ["#f3f1ec", "#5aa9e6", "#7c93c9", "#b79cff", "#e5634d", "#e0943a", "#d9a441", "#b9c98a", "#6bbf59", "#3fe0c5"];

export default function DesignPanel({ article: a, setArticle, fallbackCover, topicAccent, topicLabel, onBusy }: {
  article: Article;
  setArticle: (fn: (a: Article) => Article) => void;
  fallbackCover: string;
  topicAccent: string;
  topicLabel: string;
  onBusy: (n: 1 | -1) => void;
}) {
  const set = (part: Partial<Article>) => setArticle((x) => ({ ...x, ...part }));
  const design = (...keys: DesignKey[]) =>
    keys.map((k) => (
      <Choice key={k} label={DESIGN[k].label} options={DESIGN[k].options} value={a.design[k]} onChange={(v) => setArticle((x) => ({ ...x, design: { ...x.design, [k]: v } }))} />
    ));
  const cover = a.cover || fallbackCover;

  return (
    <div className="flex flex-col gap-5">
      <Panel title="Kopf">
        <div>
          <label htmlFor="lead" className="dash-label">Anriss</label>
          <textarea id="lead" data-rich rows={2} maxLength={600} value={a.lead} onChange={(e) => set({ lead: e.target.value })} placeholder="Ein, zwei Sätze, worum es geht. Stehen auch in der Übersicht." className="dash-input !min-h-0" />
        </div>
        {design("kopf")}
        <ImageField label="Titelbild" value={a.cover} onChange={(url) => set({ cover: url })} onBusy={onBusy} help="Leer: das Bild der Nachricht, oder ein gezeichneter Glarner Berg." />
        {cover && (
          <>
            <div className="grid gap-5 sm:grid-cols-[14rem_minmax(0,1fr)]">
              <div>
                <p className="dash-label">Bildausschnitt</p>
                {/* Maus und Finger setzen den Punkt direkt, die Regler daneben gehen mit der Tastatur */}
                <div
                  onPointerDown={(e) => {
                    const r = e.currentTarget.getBoundingClientRect();
                    set({ x: Math.round(((e.clientX - r.left) / r.width) * 100), y: Math.round(((e.clientY - r.top) / r.height) * 100) });
                  }}
                  className="relative w-full cursor-crosshair overflow-hidden rounded-[var(--radius)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cover} alt="" draggable={false} className="block h-auto w-full" />
                  <span aria-hidden className="pointer-events-none absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-black/40" style={{ left: `${a.x}%`, top: `${a.y}%` }} />
                </div>
              </div>
              <div className="flex flex-col gap-4">
                {(["x", "y"] as const).map((k) => (
                  <label key={k} className="block text-sm">
                    <span className="flex justify-between"><span>{k === "x" ? "Links nach rechts" : "Oben nach unten"}</span><span className="nums text-muted">{a[k]} %</span></span>
                    <input type="range" min={0} max={100} value={a[k]} onChange={(e) => set({ [k]: Number(e.target.value) })} className="mt-2 w-full accent-[var(--color-aqua)]" />
                  </label>
                ))}
                <div>
                  <label htmlFor="coverAlt" className="dash-label">Bildbeschreibung</label>
                  <input id="coverAlt" maxLength={200} value={a.coverAlt} onChange={(e) => set({ coverAlt: e.target.value })} placeholder="Was ist zu sehen?" className="dash-input" />
                </div>
              </div>
            </div>
            {design("format", "look")}
          </>
        )}
      </Panel>

      <Panel title="Farben und Schrift">
        <div role="group" aria-label="Akzentfarbe">
          <p className="dash-label">Akzentfarbe</p>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" aria-pressed={!a.farbe} onClick={() => set({ farbe: "" })} className="dash-choice flex items-center gap-2">
              <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: topicAccent }} />
              Wie {topicLabel}
            </button>
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Farbe ${c}`}
                aria-pressed={a.farbe === c}
                onClick={() => set({ farbe: c })}
                className="h-9 w-9 rounded-full border-4 border-surface outline outline-1 outline-transparent transition-transform hover:scale-110 active:scale-95 aria-pressed:outline-ink"
                style={{ background: c }}
              />
            ))}
            <label className="dash-choice flex cursor-pointer items-center gap-2">
              Eigene
              <input type="color" value={a.farbe || topicAccent} onChange={(e) => set({ farbe: asHex(e.target.value) })} className="h-5 w-7 cursor-pointer bg-transparent" />
            </label>
          </div>
        </div>
        {design("grund", "schrift", "groesse", "lage")}
      </Panel>

      <Panel title="Anzeigen">
        <div className="grid sm:grid-cols-2">
          {(Object.keys(SWITCHES) as SwitchKey[]).map((k) => (
            <Check key={k} checked={a.an[k]} onChange={(e) => setArticle((x) => ({ ...x, an: { ...x.an, [k]: e.target.checked } }))}>{SWITCHES[k]}</Check>
          ))}
        </div>
      </Panel>
    </div>
  );
}
