import { formatStat } from "@/lib/stats";

// Alles in Zahlen, über alle Projekte zusammengezählt. Die Werte kommen live von den Plattformen.
export default function Figures({ facts }: { facts: { value: number; label: string }[] }) {
  return (
    <section id="zahlen" aria-labelledby="zahlen-title" className="border-t border-line">
      <div className="wrap grid gap-x-8 gap-y-10 py-16 md:grid-cols-12 md:py-20">
        <h2 id="zahlen-title" className="lead font-[family-name:var(--font-sans)] font-medium md:col-span-3">Alles zusammen in Zahlen</h2>
        <dl className="grid grid-cols-2 gap-x-8 gap-y-9 md:col-span-9 md:grid-cols-[1.7fr_1fr_1fr_0.7fr]">
          {facts.map((f, i) => (
            <div key={f.label} className={`flex flex-col-reverse justify-end ${i === 0 ? "col-span-2 md:col-span-1" : ""}`}>
              <dt className="small mt-2.5 max-w-[18ch] text-muted">{f.label}</dt>
              <dd data-count={f.value} className="nums font-[family-name:var(--font-display)] text-[clamp(2.25rem,1.2rem+2.4vw,3.75rem)] font-bold leading-[0.9] tracking-[-0.045em]">
                {formatStat(f.value)}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
