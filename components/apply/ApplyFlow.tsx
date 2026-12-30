"use client";

import { useRef, useState } from "react";
import JoinForm from "@/components/JoinForm";
import { APPLY_ROLES } from "@/data/apply";

// Erst der Bereich als grosse Karte, dann das Formular. Beide teilen sich die Auswahl.
export default function ApplyFlow({ defaultRole }: { defaultRole?: string }) {
  const [role, setRole] = useState(defaultRole);
  const panel = useRef<HTMLElement>(null);

  const pick = (key: string) => {
    setRole(key);
    const el = panel.current;
    if (!el) return;
    // Die Auswahl im Formular mitziehen, auch wenn dort schon etwas angeklickt war
    const radio = el.querySelector<HTMLInputElement>(`input[name="role"][value="${key}"]`);
    if (radio) radio.checked = true;
    el.scrollIntoView({ behavior: "instant", block: "start" });
    el.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true });
  };

  return (
    <>
      <section aria-labelledby="rollen-title" className="mt-[var(--section)]">
        <h2 id="rollen-title" className="display" data-split>Pick your part.</h2>
        <ul className="mt-9 grid gap-2.5 sm:grid-cols-2 md:mt-12 lg:grid-cols-4 lg:gap-4">
          {APPLY_ROLES.map((r) => (
            <li key={r.key}>
              <button type="button" aria-pressed={role === r.key} onClick={() => pick(r.key)} className="role-card">
                <span className="font-[family-name:var(--font-display)] text-[clamp(1.5rem,1.1rem+0.9vw,2rem)] font-bold leading-[1.05] tracking-[-0.03em]">{r.label}</span>
                <span>
                  <span className="block text-ink/80">{r.text}</span>
                  <span className="mt-4 block font-medium text-aqua underline decoration-1 decoration-current/40 underline-offset-4">{role === r.key ? "Ausgewählt" : "Dafür bewerben"}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section ref={panel} id="bewerbung" aria-labelledby="form-title" className="mt-2.5 scroll-mt-20 rounded-[var(--radius)] bg-surface px-5 py-10 sm:px-8 md:py-14 lg:mt-4 lg:px-14">
        <h2 id="form-title" className="head">Sag uns kurz hoi.</h2>
        <p className="mt-3 max-w-[48ch] text-ink/80">Schreib einfach, wie du auch reden würdest. Einen Lebenslauf brauchen wir nicht, uns interessiert, was du gern machst.</p>
        <div className="mt-10 md:mt-12">
          <JoinForm defaultRole={role} onRole={setRole} />
        </div>
      </section>
    </>
  );
}
