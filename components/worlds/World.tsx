import "./worlds.css";

// Kopf jeder Projektseite: Zuerst steht da Aracle (der Klöntalersee), dann bricht die
// Welt des Projekts durch. Der Kopf bleibt dafür ein kurzes Stück stehen; wie die
// Welten ineinander übergehen, bestimmt jede Seite selbst (siehe worlds.css).
export default function World({ name, still = false, children }: { name: string; /** ohne Stehenbleiben */ still?: boolean; children: React.ReactNode }) {
  return (
    <header className={`world world-${name} ${still ? "world-still" : ""}`}>
      <div className="world-pin">{children}</div>
    </header>
  );
}

/** Alles hinter dem Text */
export function Scene({ children }: { children: React.ReactNode }) {
  return <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">{children}</div>;
}

/** Die Aracle-Seite des Übergangs */
export function Lake({ className = "", dim = true }: { className?: string; dim?: boolean }) {
  return (
    <div className={`absolute inset-0 ${className}`}>
      <picture>
        <source type="image/webp" srcSet="/images/hero/kloentalersee-1280.webp 1280w, /images/hero/kloentalersee-2560.webp 2560w" sizes="100vw" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero/kloentalersee-1280.jpg" alt="" width={2560} height={1440} fetchPriority="high" className="h-full w-full object-cover object-[55%_45%]" />
      </picture>
      {dim && <div className="absolute inset-0 bg-bg/35" />}
    </div>
  );
}

/** Verlauf hinter dem Text und unter der Navigation, in der Grundfarbe der Seite */
export function Shade({ color = "var(--color-bg)" }: { color?: string }) {
  return <div className="world-shade absolute inset-0" style={{ ["--shade" as string]: color }} />;
}
