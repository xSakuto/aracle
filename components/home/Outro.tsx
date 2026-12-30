import { COMPANY, mailto } from "@/data/company";
import Link from "next/link";
import Contours from "@/components/alpine/Contours";

// Schluss: Einladung zur Zusammenarbeit, auf den echten Höhenlinien des Kärpf.
export default function Outro() {
  return (
    <section aria-labelledby="outro-title" className="relative overflow-hidden border-t border-line">
      {/* Höhenlinien über die ganze Breite, Gipfel rechts der Mitte */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-[56%] top-1/2 w-[max(150%,96rem)] -translate-x-1/2 -translate-y-1/2 text-ink opacity-70"
      >
        <Contours label={false} />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_55%_at_50%_50%,color-mix(in_srgb,var(--color-bg)_94%,transparent),color-mix(in_srgb,var(--color-bg)_40%,transparent)_70%,transparent)]" />
      <div className="wrap relative flex min-h-[76svh] flex-col items-center justify-center py-[var(--section)] text-center">
        <p className="kicker text-aqua">Kontakt</p>
        <h2 id="outro-title" className="mega mt-5" data-split>
          Let&rsquo;s build something.
        </h2>
        <p className="lead mt-6 max-w-[34rem] text-ink/85">
          Erzähl uns, worum es geht. Wir melden uns mit einer ehrlichen
          Einschätzung und den nächsten Schritten.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/kontakt" className="btn">Projekt anfragen</Link>
          <a href={mailto()} className="btn-quiet">{COMPANY.email}</a>
        </div>
      </div>
    </section>
  );
}
