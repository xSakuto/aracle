// Gleiche Formel, Ränge und Farben wie auf den Servern (aracle_level.lua, aracle-autorank.py)
const RANKS: [number, string, string][] = [
  [1, "Neuling", "#a7afba"],
  [3, "Member", "#c4cfdf"],
  [7, "Stammi", "#38bdaf"],
  [12, "Veteran", "#16c7b5"],
  [18, "Meister", "#1fb6d0"],
  [25, "Elite", "#3b9cff"],
  [32, "Ikone", "#7c7bff"],
  [40, "Legende", "#b15fff"],
  [50, "Unikat", "#e264ea"],
];

export function levelStart(level: number) {
  const n = level - 1;
  return (1000 * n + 100 * n * (n - 1) + Math.floor((10 * n * (n - 1) * (2 * n - 1)) / 3)) * 10;
}

export function levelOf(xp: number) {
  let level = 1;
  while (levelStart(level + 1) <= xp) level++;
  const start = levelStart(level);
  const [, rank, color] = RANKS.findLast(([min]) => level >= min)!;
  return { level, rank, color, inside: xp - start, needed: levelStart(level + 1) - start };
}
