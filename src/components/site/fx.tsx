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
}: {
  to: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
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
    const c = animate(0, to, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = fmt(v)),
    });
    return () => c.stop();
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
