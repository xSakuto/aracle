import type { ReactNode } from "react";
import ProjectTile from "@/components/project/ProjectTile";
import type { Project } from "@/data/projects";

const tone: Record<string, "slate" | "glacier" | "glow"> = { highside: "glow", "beer-game": "glacier" };

/** Projektkacheln fertig gezeichnet, damit auch die Vorschau im Dashboard sie zeigen kann. */
export const profileTiles = (projects: Project[]): Record<string, ReactNode> =>
  Object.fromEntries(projects.map((p) => [p.slug, <ProjectTile key={p.slug} project={p} tone={tone[p.slug]} />]));
