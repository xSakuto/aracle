import type { ProjectCards } from "@/components/news/Article";
import { projectHref, type Project } from "@/data/projects";

/** Was ein Artikel über ein verlinktes Projekt zeigt */
export const projectCards = (projects: Project[]): ProjectCards =>
  Object.fromEntries(projects.map((p) => [p.slug, { title: p.title, text: p.shortDescription, href: projectHref(p), cover: p.coverImage }]));
