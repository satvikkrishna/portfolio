import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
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
  { label: "Verified companies", n: 1058649, note: "5 checks on their own domain" },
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
/* CrowdSense: agents, a live density field and risk tiers            */
/* ------------------------------------------------------------------ */

export function CrowdViz() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [wrap, visible] = useVisible<HTMLDivElement>();
  const reduce = useReducedMotion();
  const [tier, setTier] = useState(0);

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
    const N = window.innerWidth < 700 ? 240 : 420;
    const exits: [number, number][] = [
      [0.98, 0.25],
      [0.98, 0.75],
      [0.5, 0.02],
    ];
    const ag = Array.from({ length: N }, () => ({
      x: Math.random() * 0.6,
      y: Math.random(),
      e: Math.floor(Math.random() * 3),
      s: 0.0009 + Math.random() * 0.0012,
    }));
    const GX = 16,
      GY = 9;
    let raf = 0;
    let frame = 0;
    const draw = () => {
      const W = c.width,
        H = c.height;
      ctx.clearRect(0, 0, W, H);
      const grid = new Float32Array(GX * GY);
      for (const a of ag) {
        const [ex, ey] = exits[a.e] as [number, number];
        const dx = ex - a.x,
          dy = ey - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (!reduce) {
          a.x += (dx / d) * a.s + (Math.random() - 0.5) * 0.002;
          a.y += (dy / d) * a.s + (Math.random() - 0.5) * 0.002;
        }
        if (d < 0.03) {
          a.x = Math.random() * 0.25;
          a.y = Math.random();
          a.e = Math.random() < 0.55 ? 0 : Math.floor(Math.random() * 3);
        }
        const gx = Math.min(GX - 1, Math.max(0, Math.floor(a.x * GX)));
        const gy = Math.min(GY - 1, Math.max(0, Math.floor(a.y * GY)));
        grid[gy * GX + gx] = (grid[gy * GX + gx] ?? 0) + 1;
      }
      const cw = W / GX,
        ch = H / GY;
      let peak = 0;
      for (let i = 0; i < grid.length; i++) {
        const v = grid[i]! / (N / (GX * GY));
        peak = Math.max(peak, v);
        const k = Math.min(1, v / 4);
        const col = k < 0.5 ? `110,150,112` : k < 0.8 ? `196,150,84` : `200,80,60`;
        ctx.fillStyle = `rgba(${col},${0.08 + k * 0.5})`;
        ctx.fillRect((i % GX) * cw + 1, Math.floor(i / GX) * ch + 1, cw - 2, ch - 2);
      }
      ctx.fillStyle = "rgba(40,48,40,0.75)";
      for (const a of ag) ctx.fillRect(a.x * W, a.y * H, 2 * dpr, 2 * dpr);
      ctx.strokeStyle = "rgba(245,242,232,0.9)";
      ctx.lineWidth = 2 * dpr;
      for (const [ex, ey] of exits) {
        ctx.beginPath();
        ctx.arc(ex * W, ey * H, 7 * dpr, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (frame++ % 30 === 0) setTier(peak > 5 ? 3 : peak > 4 ? 2 : peak > 3 ? 1 : 0);
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [visible, reduce]);

  const tiers = ["Normal", "Watch", "Warning", "Critical"];
  return (
    <div ref={wrap} className="relative h-full w-full">
      <canvas
        ref={canvas}
        className="h-full w-full rounded-2xl"
        role="img"
        aria-label="Simulated crowd moving to exits with a live density heatmap"
      />
      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
        {tiers.map((t, i) => (
          <span
            key={t}
            className={`mono rounded-full px-2 py-0.5 text-[0.62rem] uppercase tracking-[0.12em] transition-all ${
              i === tier ? "bg-foreground text-background" : "glass text-muted-foreground"
            }`}
          >
            {t}
          </span>
        ))}
      </div>
      <div className="glass mono absolute bottom-3 right-3 rounded-xl px-3 py-1.5 text-[0.65rem] text-foreground">
        <span className="live-blink mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[oklch(0.6_0.15_30)]" />
        16+ FPS · 60 ms / frame · CPU
      </div>
    </div>
  );
}
