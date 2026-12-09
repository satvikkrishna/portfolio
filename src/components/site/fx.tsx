import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

/** Sets --mx/--my on hover so `.sheen` glass catches the light under the pointer. */
export function onSheen(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/** Glass card with a 3D tilt that follows the pointer (disabled on touch / reduced motion). */
export function Tilt({
  children,
  className = "",
  max = 6,
  style,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
  style?: CSSProperties;
}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0.5);
  const y = useMotionValue(0.5);
  const rx = useSpring(useTransform(y, [0, 1], [max, -max]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(x, [0, 1], [-max, max]), { stiffness: 160, damping: 18 });
  return (
    <motion.div
      data-own-tilt
      className={`sheen ${className}`}
      style={
        (reduce
          ? (style ?? {})
          : { ...style, rotateX: rx, rotateY: ry, transformPerspective: 1100 }) as never
      }
      onPointerMove={(e) => {
        onSheen(e);
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left) / r.width);
        y.set((e.clientY - r.top) / r.height);
      }}
      onPointerLeave={() => {
        x.set(0.5);
        y.set(0.5);
      }}
    >
      {children}
    </motion.div>
  );
}

/** Number that counts up once when scrolled into view. */
export function CountUp({
  to,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.8,
  className = "",
  live = false,
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
  /** keep rolling: every few seconds the digits spin and land back on the true value */
  live?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const fmt = (v: number) =>
    prefix +
    v.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }) +
    suffix;
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (reduce) {
      el.textContent = fmt(to);
      return;
    }
    let c = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = fmt(v)),
    });
    if (!live) return () => c.stop();
    let timer = 0;
    const roll = () => {
      const from = to * (0.985 + Math.random() * 0.01);
      c = animate(from, to, {
        duration: 1.1,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (v) => (el.textContent = fmt(v)),
      });
      timer = window.setTimeout(roll, 4200 + Math.random() * 3200);
    };
    timer = window.setTimeout(roll, duration * 1000 + 1500 + Math.random() * 2500);
    return () => {
      c.stop();
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, to]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {fmt(0)}
    </span>
  );
}

/** True while the element is on screen: used to pause canvases off-screen. */
export function useVisible<T extends Element>(margin = "120px") {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(!!e?.isIntersecting), {
      rootMargin: margin,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);
  return [ref, on] as const;
}

/** Words that rise in one by one. */
export function SplitWords({
  text,
  className = "",
  delay = 0,
}: {
  text: string;
  className?: string;
  delay?: number;
}) {
  const words = text.split(" ");
  return (
    <span className={className}>
      {words.map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            whileInView={{ y: "0%" }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ delay: delay + i * 0.045, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Cycles through phrases with a blur-swap. */
export function Rotator({
  items,
  every = 2400,
  className = "",
}: {
  items: string[];
  every?: number;
  className?: string;
}) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((v) => (v + 1) % items.length), every);
    return () => clearInterval(t);
  }, [items.length, every, reduce]);
  return (
    <span className={`relative inline-grid ${className}`}>
      {items.map((it, k) => (
        <motion.span
          key={it}
          className="col-start-1 row-start-1 whitespace-nowrap"
          animate={{
            opacity: k === i ? 1 : 0,
            y: k === i ? 0 : 10,
            filter: k === i ? "blur(0px)" : "blur(6px)",
          }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          aria-hidden={k !== i}
        >
          {it}
        </motion.span>
      ))}
    </span>
  );
}

export function Aurora() {
  return (
    <div className="aurora" aria-hidden>
      <i />
      <i />
      <i />
    </div>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return <span className="chip mono text-[0.72rem]">{children}</span>;
}

/**
 * Site-wide cursor layer: a soft spotlight and a trailing ring, specular light on
 * whatever glass is under the pointer, and a gentle 3D tilt on cards marked
 * `.glass` or `[data-tilt]`. Publishes --cx/--cy (-0.5..0.5) on <html> so any
 * element can parallax with the cursor from CSS. Mouse/pen only; no-op on touch.
 */
export function CursorLayer() {
  const spot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const root = document.documentElement;
    let tx = innerWidth / 2;
    let ty = innerHeight / 2;
    let rx = tx;
    let ry = ty;
    let raf = 0;
    let hot = false;
    let dirty = true;
    let tilted: HTMLElement | null = null;

    const untilt = () => {
      if (tilted) {
        tilted.style.transform = "";
        tilted = null;
      }
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      tx = e.clientX;
      ty = e.clientY;
      dirty = true;
      root.style.setProperty("--cx", (tx / innerWidth - 0.5).toFixed(3));
      root.style.setProperty("--cy", (ty / innerHeight - 0.5).toFixed(3));
      const t = e.target as Element | null;
      hot = !!t?.closest?.("a, button, [role=tab], .glass, [data-tilt]");
      const card = t?.closest?.(".glass, [data-tilt]") as HTMLElement | null;
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${tx - r.left}px`);
        card.style.setProperty("--my", `${ty - r.top}px`);
      }
      const tiltable =
        card && !card.closest("[data-own-tilt]") && card.offsetHeight > 60 ? card : null;
      if (tiltable !== tilted) untilt();
      if (tiltable && !reduce) {
        const r = tiltable.getBoundingClientRect();
        const px = (tx - r.left) / r.width - 0.5;
        const py = (ty - r.top) / r.height - 0.5;
        const k = Math.max(1.5, Math.min(5, 900 / Math.max(r.width, 1)));
        tiltable.style.transition = "transform 220ms cubic-bezier(.16,1,.3,1)";
        tiltable.style.transform = `perspective(1100px) rotateX(${(-py * k).toFixed(2)}deg) rotateY(${(px * k).toFixed(2)}deg)`;
        tilted = tiltable;
      }
    };

    const loop = () => {
      const dx = tx - rx;
      const dy = ty - ry;
      if (dirty || Math.abs(dx) + Math.abs(dy) > 0.3) {
        rx += dx * 0.2;
        ry += dy * 0.2;
        if (spot.current)
          spot.current.style.transform = `translate3d(${tx - 300}px, ${ty - 300}px, 0)`;
        if (ring.current) {
          ring.current.style.transform = `translate3d(${rx - 16}px, ${ry - 16}px, 0) scale(${hot ? 1.9 : 1})`;
          ring.current.style.opacity = hot ? "0.9" : "0.55";
        }
        dirty = false;
      }
      raf = requestAnimationFrame(loop);
    };

    const leave = () => {
      untilt();
      if (ring.current) ring.current.style.opacity = "0";
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    if (spot.current) spot.current.style.opacity = "1";
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      untilt();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [reduce]);

  return (
    <>
      <div
        ref={spot}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[1] h-[600px] w-[600px] rounded-full opacity-0 transition-opacity duration-700"
        style={{
          background: "radial-gradient(closest-side, oklch(0.79 0.048 139 / 0.16), transparent)",
          willChange: "transform",
        }}
      />
      <div
        ref={ring}
        aria-hidden
        className="pointer-events-none fixed left-0 top-0 z-[60] hidden h-8 w-8 rounded-full border border-sage-deep/70 opacity-0 [@media(pointer:fine)]:block"
        style={{ transition: "opacity 200ms ease", willChange: "transform" }}
      />
    </>
  );
}

/** Responsive WebP screenshot from /public/flagship (800w + 1600w), lazy and async. */
export function Shot({
  name,
  alt,
  className = "",
  sizes = "(max-width: 768px) 100vw, 50vw",
  eager = false,
  width = 1600,
  height = 1000,
}: {
  name: string;
  alt: string;
  className?: string;
  sizes?: string;
  eager?: boolean;
  width?: number;
  height?: number;
}) {
  return (
    <img
      src={`/flagship/${name}.webp`}
      srcSet={`/flagship/${name}-800.webp 800w, /flagship/${name}.webp 1600w`}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
