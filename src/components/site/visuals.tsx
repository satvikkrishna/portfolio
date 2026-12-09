import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CountUp, useVisible } from "./fx";

/* ------------------------------------------------------------------ */
/* JARVIS: star-dust globe, 7 chokepoints, ships moving along lanes    */
/* ------------------------------------------------------------------ */

const CHOKE: [string, number, number][] = [
  ["Hormuz", 26.6, 56.3],
  ["Red Sea", 12.6, 43.3],
  ["Suez", 30.0, 32.5],
  ["Malacca", 2.5, 101.0],
  ["Panama", 9.1, -79.7],
  ["Gibraltar", 35.95, -5.6],
  ["Bosporus", 41.1, 29.05],
];
const LANES: [number, number][] = [
  [5, 2],
  [2, 1],
  [1, 3],
  [1, 0],
  [6, 2],
  [4, 5],
  [3, 0],
];

type V3 = [number, number, number];
const toV = (lat: number, lon: number): V3 => {
  const p = (lat * Math.PI) / 180;
  const l = (lon * Math.PI) / 180;
  return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
};
function slerp(a: V3, b: V3, t: number): V3 {
  const d = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const w = Math.acos(d);
  if (w < 1e-4) return a;
  const s = Math.sin(w);
  const k1 = Math.sin((1 - t) * w) / s;
  const k2 = Math.sin(t * w) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

export function GlobeViz({ mode = "jarvis" }: { mode?: "jarvis" | "friday" }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [wrap, visible] = useVisible<HTMLDivElement>();
  const reduce = useReducedMotion();
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    const c = canvas.current;
    if (!c || !visible) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const small = window.innerWidth < 700;
    const N = small ? 520 : 1100;
    const pts: V3[] = [];
    const g = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      pts.push([Math.cos(g * i) * r, y, Math.sin(g * i) * r]);
    }
    const chokes = CHOKE.map(([, la, lo]) => toV(la, lo));
    const ships = LANES.flatMap(([a, b], i) =>
      [0, 0.33, 0.66].map((o) => ({
        a: chokes[a]!,
        b: chokes[b]!,
        t: (o + i * 0.11) % 1,
        sp: 0.0016 + (i % 3) * 0.0006,
      })),
    );
    let raf = 0;
    let rot = -1.35;
    const tilt = -0.32;
    const resize = () => {
      const r = c.getBoundingClientRect();
      c.width = r.width * dpr;
      c.height = r.height * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const W = c.width;
      const H = c.height;
      const R = Math.min(W, H) * 0.42;
      const cx = W / 2;
      const cy = H / 2;
      const friday = modeRef.current === "friday";
      const hue = friday ? "236,170,140" : "190,222,190";
      ctx.clearRect(0, 0, W, H);
      const halo = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.35);
      halo.addColorStop(0, `rgba(${hue},0.18)`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, W, H);

      const cs = Math.cos(rot),
        sn = Math.sin(rot),
        ct = Math.cos(tilt),
        st = Math.sin(tilt);
      const proj = (p: V3) => {
        const x = p[0] * cs + p[2] * sn;
        const z0 = -p[0] * sn + p[2] * cs;
        const y = p[1] * ct - z0 * st;
        const z = p[1] * st + z0 * ct;
        return [cx + x * R, cy - y * R, z] as const;
      };
      for (const p of pts) {
        const [x, y, z] = proj(p);
        const a = z > 0 ? 0.35 + z * 0.6 : 0.1;
        ctx.fillStyle = `rgba(${hue},${a})`;
        const s = (z > 0 ? 1.4 + z * 1.2 : 1) * dpr;
        ctx.fillRect(x, y, s, s);
      }
      // lanes
      ctx.lineWidth = 1.2 * dpr;
      for (const [ai, bi] of LANES) {
        ctx.beginPath();
        let started = false;
        for (let k = 0; k <= 32; k++) {
          const v = slerp(chokes[ai]!, chokes[bi]!, k / 32);
          const lift = 1 + Math.sin((k / 32) * Math.PI) * 0.06;
          const [x, y, z] = proj([v[0] * lift, v[1] * lift, v[2] * lift]);
          if (z < 0) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${hue},0.55)`;
        ctx.stroke();
      }
      // ships
      for (const s of ships) {
        if (!reduce) s.t = (s.t + s.sp) % 1;
        const v = slerp(s.a, s.b, s.t);
        const lift = 1 + Math.sin(s.t * Math.PI) * 0.06;
        const [x, y, z] = proj([v[0] * lift, v[1] * lift, v[2] * lift]);
        if (z < 0) continue;
        ctx.fillStyle = "rgba(255,255,255,0.95)";
        ctx.beginPath();
        ctx.arc(x, y, 1.9 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      // chokepoints
      const t = performance.now() / 1000;
      chokes.forEach((v, i) => {
        const [x, y, z] = proj(v);
        if (z < 0) return;
        const ph = (t * 0.6 + i * 0.17) % 1;
        ctx.strokeStyle = `rgba(${friday ? "220,90,70" : "196,120,84"},${0.8 * (1 - ph)})`;
        ctx.lineWidth = 1.2 * dpr;
        ctx.beginPath();
        ctx.arc(x, y, (3 + ph * 14) * dpr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = friday ? "rgb(220,90,70)" : "rgb(196,120,84)";
        ctx.beginPath();
        ctx.arc(x, y, 2.6 * dpr, 0, Math.PI * 2);
        ctx.fill();
        if (!small && z > 0.25) {
          ctx.font = `${10 * dpr}px ui-monospace, Menlo, monospace`;
          ctx.fillStyle = "rgba(245,242,232,0.85)";
          ctx.fillText(CHOKE[i]![0].toUpperCase(), x + 7 * dpr, y - 6 * dpr);
        }
      });
      if (!reduce) rot += 0.0019;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [visible, reduce]);

  return (
    <div ref={wrap} className="relative h-full w-full">
      <canvas
        ref={canvas}
        className="h-full w-full"
        aria-label="Rotating globe with seven maritime chokepoints and ships moving along shipping lanes"
        role="img"
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* FORGE: the funnel from a million verified companies to a shortlist  */
/* ------------------------------------------------------------------ */

const STAGES = [
  { label: "Verified companies", n: 1058917, note: "5 checks on their own domain" },
  { label: "Full-text + semantic rank", n: 1500, note: "ICP read with the words it came from" },
  { label: "Re-read live on their sites", n: 90, note: "fresh evidence, quoted" },
  { label: "Judged: would they buy this?", n: 0, note: "one question, one quote each" },
];

export function FunnelViz() {
  return (
    <div className="relative flex h-full flex-col justify-center gap-3 p-5 sm:p-8">
      {STAGES.map((s, i) => {
        const w = [100, 78, 58, 40][i];
        return (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, scaleX: 0.6 }}
            whileInView={{ opacity: 1, scaleX: 1 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ delay: 0.15 * i, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="glass mx-auto overflow-hidden rounded-2xl px-4 py-3"
            style={{ width: `${w}%` }}
          >
            <div className="relative z-10 flex items-baseline justify-between gap-3">
              <span className="mono text-[0.68rem] uppercase tracking-[0.14em] text-muted-foreground">
                0{i + 1}
              </span>
              {s.n ? (
                <CountUp
                  live
                  to={s.n}
                  className="font-display text-2xl text-foreground sm:text-3xl"
                  duration={2 + i * 0.2}
                />
              ) : (
                <span className="font-display text-2xl italic text-sage-deep sm:text-3xl">
                  shortlist
                </span>
              )}
            </div>
            <div className="relative z-10 mt-1 text-sm text-foreground">{s.label}</div>
            <div className="relative z-10 text-xs text-muted-foreground">{s.note}</div>
            <motion.span
              aria-hidden
              className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/50 to-transparent"
              animate={{ x: ["-120%", "360%"] }}
              transition={{
                duration: 3.2,
                delay: i * 0.4,
                repeat: Infinity,
                repeatDelay: 2.4,
                ease: "easeInOut",
              }}
            />
          </motion.div>
        );
      })}
      <div className="mono mt-2 text-center text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
        four orders of magnitude · every cut explainable
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Ample.Vision: a shelf twin being scanned and counted                */
/* ------------------------------------------------------------------ */

const SKU_TONES = [
  "var(--color-sage)",
  "var(--color-clay)",
  "var(--color-accent)",
  "var(--color-panel)",
  "oklch(0.8 0.05 80)",
];

export function ShelfViz() {
  const [ref, visible] = useVisible<HTMLDivElement>();
  const [count, setCount] = useState(0);
  const rows = 4;
  const cols = 8;
  const total = rows * cols;
  useEffect(() => {
    if (!visible) return;
    setCount(0);
    let n = 0;
    const t = setInterval(() => {
      n += 1;
      setCount(n);
      if (n >= total) n = 0;
    }, 140);
    return () => clearInterval(t);
  }, [visible, total]);
  const behind = (i: number) => 2 + ((i * 7) % 4);
  const stock = Array.from({ length: Math.min(count, total) }, (_, i) => 1 + behind(i)).reduce(
    (a, b) => a + b,
    0,
  );

  return (
    <div
      ref={ref}
      className="relative flex h-full flex-col justify-center p-5 sm:p-8"
      style={{ perspective: 1200 }}
    >
      <div
        className="relative mx-auto w-full max-w-md"
        style={{ transform: "rotateX(14deg) rotateY(-18deg)", transformStyle: "preserve-3d" }}
      >
        <div className="glass relative overflow-hidden rounded-2xl p-3">
          {Array.from({ length: rows }).map((_, r) => (
            <div
              key={r}
              className="relative mb-2 grid grid-cols-8 gap-1.5 border-b-4 border-foreground/15 pb-1.5 last:mb-0"
            >
              {Array.from({ length: cols }).map((__, cIdx) => {
                const i = r * cols + cIdx;
                const seen = i < count;
                return (
                  <div key={cIdx} className="relative aspect-[3/5]">
                    {/* depth: units behind the front row */}
                    {[3, 2, 1].map((d) => (
                      <span
                        key={d}
                        className="absolute inset-0 rounded-[3px] opacity-30"
                        style={{
                          background: SKU_TONES[(i + r) % 5],
                          transform: `translate(${d * 2}px, ${-d * 2}px)`,
                        }}
                      />
                    ))}
                    <span
                      className="absolute inset-0 rounded-[3px]"
                      style={{ background: SKU_TONES[(i + r) % 5] }}
                    />
                    <span
                      className="absolute -inset-[2px] rounded-[4px] border-2 transition-all duration-300"
                      style={{
                        borderColor: seen ? "var(--color-sage-deep)" : "transparent",
                        transform: seen ? "scale(1)" : "scale(1.3)",
                        opacity: seen ? 1 : 0,
                      }}
                    />
                    {seen && i === count - 1 ? (
                      <span className="mono absolute -top-4 left-0 z-10 rounded bg-foreground px-1 text-[8px] text-background">
                        SKU-{(100 + i).toString()} ×{1 + behind(i)}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[10%] bg-gradient-to-b from-transparent via-[oklch(0.585_0.058_143/0.45)] to-transparent"
            style={{ animation: visible ? "scan 2.6s linear infinite" : "none" }}
          />
        </div>
      </div>
      <div className="mx-auto mt-6 grid w-full max-w-md grid-cols-3 gap-2 text-center">
        {[
          ["detected", Math.min(count, total)],
          ["est. on shelf", stock],
          [
            "mapped",
            `R${Math.min(rows, Math.floor(Math.max(count - 1, 0) / cols) + 1)}·C${(Math.max(count - 1, 0) % cols) + 1}`,
          ],
        ].map(([k, v]) => (
          <div key={k as string} className="glass rounded-xl px-2 py-2">
            <div className="font-display text-2xl tabular-nums text-foreground">{v}</div>
            <div className="mono text-[0.62rem] uppercase tracking-[0.14em] text-muted-foreground">
              {k}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* CrowdSense: a station concourse, 8 zones, a bottleneck, an action   */
/* ------------------------------------------------------------------ */

type Phase = "build" | "act" | "clear";
const TIER_NAMES = ["Normal", "Watch", "Warning", "Critical"];
const TIER_RGB = ["110,150,112", "205,170,90", "200,120,70", "190,60,50"];

export function CrowdViz() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [wrap, visible] = useVisible<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [tier, setTier] = useState(0);
  const [phase, setPhase] = useState<Phase>("build");

  useEffect(() => {
    const c = canvas.current;
    if (!c || !visible) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const r = c.getBoundingClientRect();
      c.width = r.width * dpr;
      c.height = r.height * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    const small = window.innerWidth < 700;
    const CAP = small ? 260 : 400;
    const T = small ? [22, 40, 58] : [30, 55, 80]; // Z4 head-count thresholds for Watch/Warning/Critical
    // exits on the floor plan (normalised 0..1)
    const EX = {
      A: { x: 1, y: 0.3, rate: 0.5, open: true },
      B: { x: 0.62, y: 0, rate: 0.6, open: false },
      C: { x: 1, y: 0.8, rate: 0.32, open: true },
    };
    type Key = keyof typeof EX;
    const tokens: Record<Key, number> = { A: 0, B: 0, C: 0 };
    type Agent = { x: number; y: number; e: Key; sp: number; slow: number };
    const ag: Agent[] = [];
    const GX = 24,
      GY = 12;
    const grid = new Uint16Array(GX * GY);
    const hist: number[] = [];
    let ph: Phase = "build";
    let phT = 0;
    let critT = 0;
    let normT = 0;
    let lastTier = -1;
    let spawnAcc = 0;
    let raf = 0;

    const pickExit = (a: Agent): Key => {
      if (ph === "build") return Math.random() < 0.78 ? "A" : "C";
      let best: Key = "A";
      let bd = 9;
      (Object.keys(EX) as Key[]).forEach((k) => {
        const e = EX[k];
        if (!e.open) return;
        const d = Math.hypot(e.x - a.x, e.y - a.y) + (k === "A" ? 0.18 : 0);
        if (d < bd) {
          bd = d;
          best = k;
        }
      });
      return best;
    };
    const spawn = () => {
      const top = Math.random() < 0.5;
      const a: Agent = {
        x: 0.01 + Math.random() * 0.05,
        y: (top ? 0.25 : 0.75) + (Math.random() - 0.5) * 0.26,
        e: "A",
        sp: 0.0042 + Math.random() * 0.0022,
        slow: 0,
      };
      a.e = pickExit(a);
      ag.push(a);
    };
    const zoneOf = (x: number, y: number) => Math.min(3, Math.floor(x * 4)) + (y < 0.5 ? 0 : 4);

    const step = () => {
      phT++;
      // inflow: trains keep arriving until the system holds them
      const rate = ph === "build" ? 1.45 : ph === "act" ? 0.22 : 0.9;
      spawnAcc += rate;
      while (spawnAcc >= 1 && ag.length < CAP) {
        spawn();
        spawnAcc -= 1;
      }
      grid.fill(0);
      for (const a of ag) {
        const gx = Math.min(GX - 1, Math.floor(a.x * GX));
        const gy = Math.min(GY - 1, Math.floor(a.y * GY));
        grid[gy * GX + gx]! += 1;
      }
      (Object.keys(EX) as Key[]).forEach((k) => {
        if (EX[k].open) tokens[k] = Math.min(1.5, tokens[k] + EX[k].rate);
      });
      for (let i = ag.length - 1; i >= 0; i--) {
        const a = ag[i]!;
        const e = EX[a.e];
        if (!e.open) a.e = pickExit(a);
        const tx = EX[a.e].x,
          ty = EX[a.e].y;
        const dx = tx - a.x,
          dy = ty - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 0.05) {
          if (tokens[a.e] >= 1) {
            tokens[a.e] -= 1;
            ag.splice(i, 1);
            continue;
          }
        }
        const gx = Math.min(GX - 1, Math.floor(a.x * GX));
        const gy = Math.min(GY - 1, Math.floor(a.y * GY));
        const local = grid[gy * GX + gx] ?? 0;
        const k = Math.max(0.12, 1 - Math.max(0, local - 7) / 12);
        a.slow = 1 - k;
        const v = a.sp * k;
        a.x = Math.min(0.995, Math.max(0.005, a.x + (dx / d) * v + (Math.random() - 0.5) * 0.0016));
        a.y = Math.min(0.99, Math.max(0.01, a.y + (dy / d) * v + (Math.random() - 0.5) * 0.0016));
      }
      // focus zone Z4 (top-right)
      let z4 = 0;
      for (const a of ag) if (zoneOf(a.x, a.y) === 3) z4++;
      hist.push(z4);
      if (hist.length > 360) hist.shift();
      const t = z4 >= T[2]! ? 3 : z4 >= T[1]! ? 2 : z4 >= T[0]! ? 1 : 0;
      if (t !== lastTier) {
        lastTier = t;
        setTier(t);
      }
      if (ph === "build") {
        critT = t === 3 ? critT + 1 : 0;
        if (critT > 50 || phT > 1500) {
          ph = "act";
          phT = 0;
          EX.B.open = true;
          setPhase("act");
          for (const a of ag) a.e = pickExit(a);
        }
      } else if (ph === "act") {
        normT = t === 0 ? normT + 1 : 0;
        if ((normT > 80 && phT > 240) || phT > 1500) {
          ph = "clear";
          phT = 0;
          setPhase("clear");
        }
      } else if (phT > 200) {
        ph = "build";
        phT = 0;
        normT = 0;
        critT = 0;
        EX.B.open = false;
        setPhase("build");
        for (const a of ag) a.e = pickExit(a);
      }
    };

    const draw = () => {
      if (!reduce) step();
      const W = c.width,
        H = c.height;
      const pad = 14 * dpr;
      const floorH = H * 0.72;
      const fx = (x: number) => pad + x * (W - 2 * pad);
      const fy = (y: number) => pad + y * (floorH - 2 * pad);
      ctx.clearRect(0, 0, W, H);
      // zones
      const zc = new Array(8).fill(0) as number[];
      for (const a of ag) zc[zoneOf(a.x, a.y)]! += 1;
      for (let z = 0; z < 8; z++) {
        const col = z % 4,
          row = z < 4 ? 0 : 1;
        const n = zc[z]!;
        const zt = n >= T[2]! ? 3 : n >= T[1]! ? 2 : n >= T[0]! ? 1 : 0;
        ctx.fillStyle = `rgba(${TIER_RGB[zt]},${0.1 + Math.min(1, n / T[2]!) * 0.32})`;
        const x0 = fx(col / 4),
          y0 = fy(row / 2),
          w = fx((col + 1) / 4) - x0,
          h = fy((row + 1) / 2) - y0;
        ctx.fillRect(x0, y0, w, h);
        ctx.setLineDash([4 * dpr, 4 * dpr]);
        ctx.strokeStyle = z === 3 ? "rgba(40,48,40,0.55)" : "rgba(40,48,40,0.16)";
        ctx.lineWidth = (z === 3 ? 1.6 : 1) * dpr;
        ctx.strokeRect(x0, y0, w, h);
        ctx.setLineDash([]);
        ctx.font = `${10 * dpr}px ui-monospace, Menlo, monospace`;
        ctx.fillStyle = "rgba(40,48,40,0.6)";
        ctx.fillText(`Z${z + 1}`, x0 + 6 * dpr, y0 + 14 * dpr);
        ctx.fillStyle = "rgba(40,48,40,0.45)";
        ctx.fillText(String(n), x0 + w - 22 * dpr, y0 + 14 * dpr);
      }
      // walls with gaps for exits and platform entrances
      ctx.strokeStyle = "rgba(40,48,40,0.85)";
      ctx.lineWidth = 3 * dpr;
      const gap = 0.06;
      ctx.beginPath();
      ctx.moveTo(fx(0), fy(0));
      ctx.lineTo(fx(EX.B.x - gap), fy(0));
      ctx.moveTo(fx(EX.B.x + gap), fy(0));
      ctx.lineTo(fx(1), fy(0));
      ctx.lineTo(fx(1), fy(EX.A.y - gap * 1.6));
      ctx.moveTo(fx(1), fy(EX.A.y + gap * 1.6));
      ctx.lineTo(fx(1), fy(EX.C.y - gap * 1.4));
      ctx.moveTo(fx(1), fy(EX.C.y + gap * 1.4));
      ctx.lineTo(fx(1), fy(1));
      ctx.lineTo(fx(0), fy(1));
      ctx.lineTo(fx(0), fy(0.86));
      ctx.moveTo(fx(0), fy(0.64));
      ctx.lineTo(fx(0), fy(0.36));
      ctx.moveTo(fx(0), fy(0.14));
      ctx.lineTo(fx(0), fy(0));
      ctx.stroke();
      // exit B door
      if (!EX.B.open) {
        ctx.strokeStyle = "rgb(190,60,50)";
        ctx.lineWidth = 4 * dpr;
        ctx.beginPath();
        ctx.moveTo(fx(EX.B.x - gap), fy(0));
        ctx.lineTo(fx(EX.B.x + gap), fy(0));
        ctx.stroke();
      }
      ctx.font = `600 ${10 * dpr}px ui-monospace, Menlo, monospace`;
      ctx.fillStyle = "rgba(40,48,40,0.85)";
      ctx.fillText("EXIT A", fx(1) - 48 * dpr, fy(EX.A.y) + 4 * dpr);
      ctx.fillText("EXIT C", fx(1) - 48 * dpr, fy(EX.C.y) + 4 * dpr);
      ctx.fillStyle = EX.B.open ? "rgb(60,120,70)" : "rgb(190,60,50)";
      ctx.fillText(
        EX.B.open ? "EXIT B · OPEN" : "EXIT B · CLOSED",
        fx(EX.B.x) - 40 * dpr,
        fy(0) + 16 * dpr,
      );
      ctx.fillStyle = "rgba(40,48,40,0.55)";
      ctx.fillText("▶ PLATFORM 1", fx(0) + 6 * dpr, fy(0.25) + 4 * dpr);
      ctx.fillText("▶ PLATFORM 2", fx(0) + 6 * dpr, fy(0.75) + 4 * dpr);
      // people
      for (const a of ag) {
        ctx.fillStyle =
          a.slow > 0.6
            ? "rgba(190,60,50,0.9)"
            : a.slow > 0.3
              ? "rgba(200,120,70,0.9)"
              : "rgba(40,56,44,0.8)";
        ctx.fillRect(fx(a.x) - dpr, fy(a.y) - dpr, 2.2 * dpr, 2.2 * dpr);
      }
      // forecast strip: Z4 head count, tier lines, 5 s and 45 s projections
      const cy0 = floorH + 6 * dpr,
        ch = H - cy0 - 8 * dpr,
        cx0 = pad,
        cw = W - 2 * pad;
      const maxV = T[2]! * 1.5;
      const Y = (v: number) => cy0 + ch - Math.min(1, v / maxV) * ch;
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.fillRect(cx0, cy0, cw, ch);
      T.forEach((th, k) => {
        ctx.strokeStyle = `rgba(${TIER_RGB[k + 1]},0.6)`;
        ctx.setLineDash([3 * dpr, 4 * dpr]);
        ctx.lineWidth = dpr;
        ctx.beginPath();
        ctx.moveTo(cx0, Y(th));
        ctx.lineTo(cx0 + cw, Y(th));
        ctx.stroke();
      });
      ctx.setLineDash([]);
      const nowX = cx0 + cw * 0.72;
      const stepX = (nowX - cx0) / 360;
      ctx.strokeStyle = "rgba(40,48,40,0.85)";
      ctx.lineWidth = 1.6 * dpr;
      ctx.beginPath();
      hist.forEach((v, k) => {
        const x = nowX - (hist.length - 1 - k) * stepX;
        if (k === 0) ctx.moveTo(x, Y(v));
        else ctx.lineTo(x, Y(v));
      });
      ctx.stroke();
      if (hist.length > 60) {
        const n = 60,
          last = hist[hist.length - 1]!,
          first = hist[hist.length - n]!;
        const slope = (last - first) / n;
        const proj = (f: number) => Math.max(0, last + slope * f);
        ctx.setLineDash([5 * dpr, 4 * dpr]);
        ctx.strokeStyle = "rgba(200,120,70,0.95)";
        ctx.beginPath();
        ctx.moveTo(nowX, Y(last));
        ctx.lineTo(nowX + cw * 0.08, Y(proj(300)));
        ctx.stroke();
        ctx.strokeStyle = "rgba(200,120,70,0.45)";
        ctx.beginPath();
        ctx.moveTo(nowX + cw * 0.08, Y(proj(300)));
        ctx.lineTo(cx0 + cw, Y(proj(2700 * 0.25)));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = "rgba(40,48,40,0.3)";
      ctx.beginPath();
      ctx.moveTo(nowX, cy0);
      ctx.lineTo(nowX, cy0 + ch);
      ctx.stroke();
      ctx.font = `${9 * dpr}px ui-monospace, Menlo, monospace`;
      ctx.fillStyle = "rgba(40,48,40,0.6)";
      ctx.fillText("Z4 HEAD COUNT", cx0 + 6 * dpr, cy0 + 12 * dpr);
      ctx.fillText("NOW", nowX + 4 * dpr, cy0 + 12 * dpr);
      ctx.fillText("+5 s", nowX + cw * 0.08 - 10 * dpr, cy0 + ch - 4 * dpr);
      ctx.fillText("+45 s", cx0 + cw - 34 * dpr, cy0 + ch - 4 * dpr);
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [visible, reduce]);

  return (
    <div ref={wrap} className="relative h-full w-full">
      <canvas
        ref={canvas}
        className="h-full w-full rounded-2xl bg-[oklch(0.97_0.01_92)]"
        role="img"
        aria-label="Simulated station concourse: crowds build at Exit A until zone 4 turns critical, CrowdSense opens Exit B and holds incoming trains, and the zone recovers"
      />
      <div className="absolute left-3 top-[calc(72%-2.2rem)] flex flex-wrap items-center gap-1.5">
        <span className="mono text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
          Z4
        </span>
        {TIER_NAMES.map((t, i) => (
          <span
            key={t}
            className={`mono rounded-full px-2 py-0.5 text-[0.6rem] uppercase tracking-[0.12em] transition-all duration-300 ${
              i === tier ? "text-white" : "bg-white/70 text-muted-foreground"
            }`}
            style={i === tier ? { background: `rgb(${TIER_RGB[i]})` } : undefined}
          >
            {t}
          </span>
        ))}
      </div>
      <AnimatePresence>
        {phase !== "build" ? (
          <motion.div
            key={phase}
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="glass absolute right-3 top-8 max-w-[15rem] rounded-xl px-3 py-2 text-[0.72rem] leading-snug text-foreground"
          >
            <div className="mono relative z-10 mb-1 text-[0.6rem] uppercase tracking-[0.14em] text-muted-foreground">
              #crowd-ops · CrowdSense
            </div>
            {phase === "act" ? (
              <div className="relative z-10">
                <strong className="text-[rgb(190,60,50)]">Z4 critical.</strong> Open Exit B now;
                hold incoming trains at Platform 1 and 2.
              </div>
            ) : (
              <div className="relative z-10">
                <strong className="text-[rgb(60,120,70)]">Z4 back to normal.</strong> Exit B can
                close; resume arrivals.
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
