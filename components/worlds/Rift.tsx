import { Lake } from "@/components/worlds/World";

// Highside: Aracle reisst auf. Der See liegt wie eine Decke über der Rennstrecke, ein
// Riss läuft schräg hindurch und verzweigt sich, dann schieben sich die vier Platten
// auseinander. Die Linien werden einmal berechnet, immer mit demselben Muster.

type P = [number, number];

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}
const r = rng(29);

// Gerade Strecke zu einer rauen Risslinie zerlegen (Mittelpunktverschiebung)
function crack(a: P, b: P, amp: number, depth: number): P[] {
  if (depth === 0) return [a, b];
  const k = 0.5 + (r() - 0.5) * 0.24;
  const nx = b[1] - a[1];
  const ny = a[0] - b[0];
  const len = Math.hypot(nx, ny) || 1;
  const off = (r() - 0.5) * 2 * amp;
  const m: P = [a[0] + (b[0] - a[0]) * k + (nx / len) * off, a[1] + (b[1] - a[1]) * k + (ny / len) * off];
  return [...crack(a, m, amp * 0.54, depth - 1), ...crack(m, b, amp * 0.54, depth - 1).slice(1)];
}

const A: P = [48, 34]; // Abzweigung nach links
const B: P = [57, 57]; // Abzweigung nach rechts
const top = crack([66, -4], A, 5, 5);
const mid = crack(A, B, 4, 4);
const bottom = crack(B, [37, 104], 5, 5);
const left = crack(A, [-4, 58], 5, 5);
const right = crack(B, [104, 34], 5, 5);
const rev = (p: P[]) => [...p].reverse();

const PLATES = [
  { id: "lt", pts: [...top, ...left, [-4, -4] as P] },
  { id: "lb", pts: [...mid, ...bottom, [-4, 104] as P, ...rev(left)] },
  { id: "rt", pts: [...rev(top), [104, -4] as P, ...rev(right), ...rev(mid)] },
  { id: "rb", pts: [...rev(bottom), ...right, [104, 104] as P] },
];
const poly = (pts: P[]) => `polygon(${pts.map((p) => `${p[0].toFixed(2)}% ${p[1].toFixed(2)}%`).join(",")})`;

export default function Rift() {
  return (
    <>
      {PLATES.map(({ id, pts }) => {
        const clipPath = poly(pts);
        return (
          <div key={id} className={`rift rift-${id}`}>
            <div className="rift-in">
              {/* Bruchkante: dieselbe Form, leicht versetzt, gibt der Platte Dicke */}
              <div className="rift-edge" style={{ clipPath }} />
              <div className="absolute inset-0" style={{ clipPath }}>
                <Lake dim={false} />
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}
