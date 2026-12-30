import PillarMark from "@/components/alpine/PillarMark";
import type { Project } from "@/data/projects";
import { PILLAR_MOUNTAIN } from "@/lib/mountains";

// Typografisches Projektplakat für Projekte ohne eigenes Foto:
// Titel, Kategorie und der Glarner Gipfel des Bereichs. Kein Stockfoto.
const tones = {
  slate: { bg: "#1a1a1b", ink: "var(--color-ink)", line: "var(--color-aqua)" },
  glacier: { bg: "#f3f1ec", ink: "#0d0d0e", line: "#0d0d0e" },
  glow: { bg: "#c4c0b7", ink: "#0d0d0e", line: "#0d0d0e" },
} as const;

export default function ProjectPoster({
  project,
  tone = "slate",
  className = "",
  size = "md",
}: {
  project: Pick<Project, "slug" | "title" | "category" | "year" | "pillar" | "mark">;
  tone?: keyof typeof tones;
  className?: string;
  size?: "md" | "lg";
}) {
  const t = tones[tone];
  const mountain = PILLAR_MOUNTAIN[project.pillar];
  const longest = Math.max(4, ...project.title.split(/\s+/).map((w) => w.length));
  return (
    <div
      role="img"
      aria-label={`${project.title}, ${project.category}`}
      className={`@container relative flex flex-col overflow-hidden p-6 md:p-8 ${className}`}
      style={{ background: t.bg, color: t.ink, ["--curtain" as string]: t.bg }}
    >
      <div className="kicker flex justify-between opacity-70">
        <span>{project.category}</span>
        <span className="nums">{project.year}</span>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0" style={{ color: t.line }}>
        <PillarMark mountain={mountain} ratio={16 / 10} caption={false} className="opacity-80" />
      </div>
      {project.mark ? (
        // Logo statt Titel, wenn das Projekt eins hat
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={project.mark}
          alt=""
          aria-hidden
          loading="lazy"
          className="relative mx-auto my-auto max-h-[46%] w-auto max-w-[62%] bg-transparent object-contain pb-[12%] drop-shadow-[0_8px_24px_rgb(0_0_0/0.35)]"
        />
      ) : (
      <p
        className="relative mt-5 font-[650] leading-[0.9] tracking-[-0.05em]"
        // Schriftgrösse nach längstem Wort, damit lange Namen nie aus der Karte laufen
        style={{ fontSize: `min(${size === "lg" ? "8rem" : "4.5rem"}, ${Math.round(140 / longest)}cqi)` }}
      >
        {project.title}
      </p>
      )}
    </div>
  );
}
