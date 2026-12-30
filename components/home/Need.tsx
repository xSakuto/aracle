import Link from "next/link";

// Womit Leute zu uns kommen, als ein Satz zum Anklicken. Jeder Teil öffnet das
// Formular schon mit dem passenden Thema.
const needs: { text: string; type: string }[] = [
  { text: "eine Website", type: "web" },
  { text: "ein Logo", type: "brand" },
  { text: "ein Video", type: "video" },
  { text: "einen Server", type: "hosting" },
  { text: "etwas ganz anderes", type: "other" },
];

export default function Need() {
  return (
    <section aria-labelledby="need-title" className="wrap flex min-h-[72svh] flex-col justify-center pb-[var(--section)] pt-10">
      <h2 id="need-title" className="lead font-[family-name:var(--font-sans)] font-medium text-muted">Ich brauche</h2>
      <ul className="need mt-4">
        {needs.map((n, i) => (
          <li key={n.type} data-reveal style={{ ["--i" as string]: i }}>
            <Link href={`/kontakt?typ=${n.type}`} className="need-link">
              {n.text}
              <span aria-hidden className="need-line" />
            </Link>
            <span aria-hidden className="need-join">{i < needs.length - 2 ? "," : i === needs.length - 2 ? " oder" : "."}</span>
          </li>
        ))}
      </ul>
      <p className="lead mt-10 max-w-[44ch] text-ink/80 md:mt-14" data-reveal>
        Erzähl uns, worum es geht. Wir sagen dir ehrlich, ob und wie wir es umsetzen können.
        Dass wir es können, zeigen unsere eigenen Projekte.
      </p>
    </section>
  );
}
