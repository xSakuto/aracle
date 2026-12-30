import { Lake } from "@/components/worlds/World";
import { WIGGIS } from "@/data/panorama/wiggis";

// Die Übergänge der einzelnen Seiten. Jeder besteht aus einem Einstieg beim Laden (bis
// etwa zur Hälfte offen) und einem zweiten Teil, der direkt am Scrollen hängt. Beides sind
// getrennte, verschachtelte Elemente, damit sich die Bewegungen einfach addieren.

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

/* ---------- Beer Game: das Bier steigt über den See, darunter die Taverne ---------- */
const foam = (() => {
  const r = rng(5);
  return Array.from({ length: 64 }, (_, i) => ({ x: (i / 63) * 1600 + (r() - 0.5) * 20, y: 74 + (r() - 0.5) * 34, r: 22 + r() * 26, s: r() }));
})();
const bubbles = (() => {
  const r = rng(17);
  return Array.from({ length: 22 }, () => ({ left: r() * 100, size: 4 + r() * 9, dur: 4 + r() * 5, delay: -r() * 9 }));
})();

export function Pour() {
  return (
    <div className="pour absolute inset-0">
      <div className="pour-clip absolute inset-0 overflow-clip">
        <div className="pour-back absolute inset-0"><div className="pour-back2 absolute inset-0"><Lake /></div></div>
      </div>
      <div className="pour-beer absolute inset-x-0 top-full">
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(236_158_52/0.94),rgb(196_108_22/0.72)_18svh,rgb(120_58_10/0.28)_46svh,transparent_74svh)]" />
        {bubbles.map((b, i) => (
          <span key={i} className="pour-bubble" style={{ left: `${b.left.toFixed(2)}%`, width: b.size.toFixed(1) + "px", height: b.size.toFixed(1) + "px", animationDuration: `${b.dur.toFixed(2)}s`, animationDelay: `${b.delay.toFixed(2)}s` }} />
        ))}
        <svg viewBox="0 0 1600 140" preserveAspectRatio="none" className="pour-foam">
          <rect x="-20" y="72" width="1640" height="44" fill="#f0dcb4" />
          {foam.map((c, i) => <circle key={i} cx={c.x.toFixed(1)} cy={(c.y + 26).toFixed(1)} r={(c.r * 0.8).toFixed(1)} fill="#e6cd9c" />)}
          {foam.map((c, i) => <circle key={`o${i}`} cx={c.x.toFixed(1)} cy={c.y.toFixed(1)} r={c.r.toFixed(1)} fill={c.s > 0.6 ? "#fff6e0" : "#f8e9c8"} />)}
        </svg>
      </div>
    </div>
  );
}

/* ---------- Hosting: der Berg geht auf wie ein Tor, dahinter die Server ---------- */
const ridge = WIGGIS.paths.find((p) => p.sky)!;

export function Gate() {
  return (
    <>
      {(["l", "r"] as const).map((side) => (
        <div key={side} className={`gate gate-${side}`}>
          <div className="gate-in">
            <div className="gate-leaf">
              <Lake />
              <svg viewBox={`0 0 ${WIGGIS.w} 640`} preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[62%] w-full">
                <path d={`${ridge.d}L${WIGGIS.w} 640L0 640Z`} fill="#141b1f" />
              </svg>
            </div>
            <span className="gate-edge" />
          </div>
        </div>
      ))}
    </>
  );
}

/* ---------- Minecraft: der See verpixelt und wird Block für Block abgebaut ---------- */
const COLS = 16;
const ROWS = 9;
const blocks = (() => {
  const r = rng(23);
  return Array.from({ length: COLS * ROWS }, (_, i) => {
    const x = i % COLS;
    const y = Math.floor(i / COLS);
    const k = (1 - x / (COLS - 1)) * 0.72 + (y / (ROWS - 1)) * 0.1 + r() * 0.3;
    return { x, y, k };
  });
})();

export function Blocks() {
  return (
    <>
      <div className="cover-169">
        {blocks.map(({ x, y, k }) => {
          const gone = k < 0.52;
          return (
            <span
              key={`${x}-${y}`}
              className={`block169 ${gone ? "block-gone" : "block-left"}`}
              style={{
                left: `${(x / COLS) * 100}%`,
                top: `${(y / ROWS) * 100}%`,
                backgroundPosition: `${((x / (COLS - 1)) * 100).toFixed(3)}% ${((y / (ROWS - 1)) * 100).toFixed(3)}%`,
                ["--t" as string]: `${Math.round(900 + k * 1700)}ms`,
                ["--s" as string]: ((k - 0.52) * 70).toFixed(1),
              }}
            />
          );
        })}
      </div>
      <div className="lid absolute inset-0"><Lake dim={false} /></div>
    </>
  );
}

/* ---------- Swizzly: der See zieht in Streifen vorbei wie die Strasse im Augenwinkel ---------- */
const CUTS = [0, 9, 23, 31, 46, 55, 69, 78, 91, 108];
const REST = [-46, -24, -62, -34, -12, -44, -20, -30, -8];
const GO = [-70, -110, -60, -96, -130, -80, -120, -90, -140];

export function Slices() {
  return (
    <>
      {REST.map((x, i) => (
        <div key={i} className="slice" style={{ ["--go" as string]: `${GO[i]}vw` }}>
          <div className="slice-in" style={{ ["--x" as string]: `${x}vw`, ["--t" as string]: `${250 + i * 55}ms`, clipPath: `polygon(0 ${CUTS[i] + 4}%, 100% ${CUTS[i] - 4}%, 100% ${CUTS[i + 1] - 4.15}%, 0 ${CUTS[i + 1] + 3.85}%)` }}>
            <Lake dim={false} />
          </div>
        </div>
      ))}
    </>
  );
}

/* ---------- Portal: ein Loch im See, beim Scrollen fliegt man hindurch ---------- */
const star = (() => {
  // Vierzackiger Stern mit eingezogenen Seiten, Radius 1
  const pts: [number, number][] = [];
  for (let q = 0; q < 4; q++) {
    for (let i = 0; i < 12; i++) {
      const t = i / 12;
      const x = (1 - t) ** 3;
      const y = t ** 3;
      const a = (q * Math.PI) / 2;
      pts.push([x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
    }
  }
  pts.push(pts[0]);
  return `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${pts.map(([x, y]) => `calc(var(--px) + var(--pr) * ${x.toFixed(3)}) calc(var(--py) + var(--pr) * ${y.toFixed(3)})`).join(",")}, 0 0)`;
})();

export function Portal({ shape }: { shape: "circle" | "star" }) {
  return (
    <>
      <div className={`portal portal-${shape}`}>
        <div className="portal-plane" style={shape === "star" ? { clipPath: star } : undefined}><Lake /></div>
        {shape === "circle" && (
          <svg viewBox="-110 -110 220 220" className="portal-ring">
            <circle r="100" />
            <circle r="106" strokeDasharray="42 13 6 13" />
            {[45, 135, 225, 315].map((a) => <path key={a} d="M0 -110v-14l9 -9v-16" transform={`rotate(${a})`} />)}
          </svg>
        )}
      </div>
      <div className="lid absolute inset-0"><Lake /></div>
    </>
  );
}

/* ---------- Nebel: der See löst sich auf, dahinter steht das Projekt ---------- */
export function Fog() {
  return (
    <>
      <div className="fog-lake"><div className="fog-in"><Lake dim={false} /></div></div>
      <div className="fog-bank fog-a"><span /></div>
      <div className="fog-bank fog-b"><span /></div>
    </>
  );
}

/* ---------- Marschroute für Milvia: Schritt für Schritt den Wald hoch ---------- */
const route = (() => {
  // Drei Kehren von unten rechts bis zum Ziel, in gleichmässige Schritte zerlegt
  const legs: [number, number][][] = [
    [[900, 960], [1000, 820], [1390, 800], [1300, 660]],
    [[1300, 660], [1210, 520], [900, 590], [930, 450]],
    [[930, 450], [955, 330], [1200, 370], [1180, 235]],
  ];
  const raw = legs.flatMap(([a, b, c, d]) =>
    Array.from({ length: 80 }, (_, i) => {
      const t = i / 80, u = 1 - t;
      return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]) as [number, number];
    }),
  );
  const out: { x: number; y: number; a: number }[] = [];
  let run = 0;
  for (let i = 1; i < raw.length; i++) {
    const dx = raw[i][0] - raw[i - 1][0], dy = raw[i][1] - raw[i - 1][1];
    run += Math.hypot(dx, dy);
    if (run >= 27) {
      run = 0;
      out.push({ x: Math.round(raw[i][0]), y: Math.round(raw[i][1]), a: Math.round((Math.atan2(dy, dx) * 180) / Math.PI) });
    }
  }
  return out;
})();

export function Route() {
  return (
    <svg viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 h-full w-full max-md:h-[78%]">
      {route.map((s, i) => (
        <rect key={i} className="route-step" style={{ ["--t" as string]: `${1200 + i * 38}ms` }} x="-8" y="-2.5" width="16" height="5" rx="2.5" fill="#e5232b" transform={`translate(${s.x} ${s.y}) rotate(${s.a})`} />
      ))}
      <g className="route-step" style={{ ["--t" as string]: `${1300 + route.length * 38}ms` }}>
        <circle cx="1180" cy="205" r="25" fill="#e5232b" />
        <path d="M1180 191v28M1166 205h28" stroke="#fff" strokeWidth="8" />
      </g>
    </svg>
  );
}
