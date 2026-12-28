import Link from "next/link";
import { formatStat } from "@/lib/stats";

// Echte Zahlen, die hochzählen. Aufrufe und Follower kommen live von den Plattformen.
export default function Numbers({ facts }: { facts: { value: number; label: string }[] }) {
  return (
    <section aria-labelledby="numbers-title" className="wrap py-[var(--section)]">
      <p className="kicker text-aqua">Seit 2017</p>
      <h2 id="numbers-title" className="head mt-4 max-w-[18ch]" data-split>
        From a YouTube channel to a studio.
      </h2>
      <dl className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2">
        {facts.map((f) => (
          <div key={f.label} data-reveal className="flex flex-col-reverse justify-end border-t border-line pt-6">
            <dt className="lead mt-4 text-muted">{f.label}</dt>
            <dd
              data-count={f.value}
              className="nums font-[family-name:var(--font-display)] text-[clamp(3.5rem,1.5rem+6vw,7.5rem)] font-[600] leading-[0.9] tracking-[-0.05em]"
            >
              {formatStat(f.value)}
            </dd>
          </div>
        ))}
      </dl>
      <Link href="/history" className="link-under mt-12 inline-flex min-h-11 items-center font-semibold">
        The Aracle Journey
      </Link>
    </section>
  );
}
