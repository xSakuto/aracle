// Linien-Icons im Team-Bereich, alle auf demselben 20er-Raster und mit gleicher Strichstärke.
const PATHS = {
  home: "M3.5 3.5h5v6h-5zM11.5 3.5h5v3.5h-5zM11.5 10h5v6.5h-5zM3.5 12.5h5v4h-5z",
  folder: "M2.75 5.5c0-.7.55-1.25 1.25-1.25h3.6l1.9 2h6.5c.7 0 1.25.55 1.25 1.25v7c0 .7-.55 1.25-1.25 1.25H4c-.7 0-1.25-.55-1.25-1.25z",
  user: "M10 10a3.25 3.25 0 1 0 0-6.5A3.25 3.25 0 0 0 10 10zM3.75 16.5c.6-2.7 3-4.25 6.25-4.25s5.65 1.55 6.25 4.25",
  inbox: "M2.75 11.25 5 4.25h10l2.25 7v4.5H2.75zM2.75 11.25H7a3 3 0 0 0 6 0h4.25",
  news: "M4 3.5h9l3 3v10H4zM7 8h4M7 11h6M7 14h6",
  chat: "M3.25 4.25h13.5v9H9.5l-3.75 3v-3h-2.5z",
  team: "M7.5 9.5a2.75 2.75 0 1 0 0-5.5 2.75 2.75 0 0 0 0 5.5zM2.25 16c.5-2.5 2.5-4 5.25-4s4.75 1.5 5.25 4M13 4.25a2.75 2.75 0 0 1 0 5M14.75 12.25c1.6.5 2.65 1.8 3 3.75",
  pulse: "M2.5 10.5h3.25L8 4.5l4 11 2.25-5h3.25",
  game: "M6.5 6h7a4 4 0 0 1 4 4v1.75a2.25 2.25 0 0 1-4.1 1.25h-6.8a2.25 2.25 0 0 1-4.1-1.25V10a4 4 0 0 1 4-4zM7 8.25v3M5.5 9.75h3M13.25 9.75h.01",
  eye: "M2.25 10S5 4.75 10 4.75 17.75 10 17.75 10 15 15.25 10 15.25 2.25 10 2.25 10zM10 12.25a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5z",
  external: "M8 4.5H4.5v11h11V12M11.5 4.5h4v4M15.5 4.5 9 11",
  logout: "M8.5 4H4.25v12H8.5M8 10h8.25M13.25 7l3 3-3 3",
  chevron: "m8 5 5 5-5 5",
  up: "m5 12 5-5 5 5",
  down: "m5 8 5 5 5-5",
  plus: "M10 4v12M4 10h12",
  copy: "M7.5 7.5h9v9h-9zM4 12.5H3.5v-9h9V4",
  trash: "M3.5 5.5h13M8 5.5v-2h4v2M5 5.5l.75 11h8.5L15 5.5M8.5 8.5v5M11.5 8.5v5",
  grip: "M7.5 5h.01M12.5 5h.01M7.5 10h.01M12.5 10h.01M7.5 15h.01M12.5 15h.01",
} as const;
export type IconName = keyof typeof PATHS;

export default function Icon({ name, className = "h-[1.125rem] w-[1.125rem]" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
