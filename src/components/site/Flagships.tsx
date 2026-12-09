import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowUpRight, ArrowRight, Github } from "lucide-react";
import { Aurora, Chip, CountUp, Shot, SplitWords, Tilt, onSheen } from "./fx";
import { CrowdViz, FunnelViz, ShelfViz } from "./visuals";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ---------------------------------------------------------------- */
/* Shared bits                                                       */
/* ---------------------------------------------------------------- */

type Stat = { n: number; label: string; prefix?: string; suffix?: string; decimals?: number };

function Stats({ items, dark = false }: { items: Stat[]; dark?: boolean }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {items.map((s, i) => (
        <motion.div
          key={s.label}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-8% 0px" }}
          transition={{ delay: i * 0.06, duration: 0.7, ease: EASE }}
          className={`${dark ? "glass-dark" : "glass"} sheen rounded-2xl px-4 py-3`}
          onPointerMove={onSheen}
        >
          <CountUp
            to={s.n}
            prefix={s.prefix ?? ""}
            suffix={s.suffix ?? ""}
            decimals={s.decimals ?? 0}
            live
            className={`font-display text-3xl sm:text-4xl ${dark ? "text-[oklch(0.96_0.012_92)]" : "text-foreground"}`}
          />
          <div
            className={`mt-1 text-xs leading-snug ${dark ? "text-white/60" : "text-muted-foreground"}`}
          >
            {s.label}
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function Pipeline({ steps, dark = false }: { steps: string[]; dark?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {steps.map((s, i) => (
        <motion.span
          key={s}
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.07, duration: 0.5, ease: EASE }}
          className="inline-flex items-center gap-1.5"
        >
          <span
            className={`mono rounded-lg px-2.5 py-1 text-[0.7rem] ${
              dark ? "border border-white/15 bg-white/5 text-white/85" : "glass text-foreground"
            }`}
          >
            {s}
          </span>
          {i < steps.length - 1 ? (
            <ArrowRight className={`h-3 w-3 ${dark ? "text-white/40" : "text-muted-foreground"}`} />
          ) : null}
        </motion.span>
      ))}
    </div>
  );
}

function Label({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <div
      className={`mono mb-3 text-[0.68rem] uppercase tracking-[0.2em] ${dark ? "text-white/50" : "text-muted-foreground"}`}
    >
      {children}
    </div>
  );
}

function ChapterHead({
  index,
  name,
  meta,
  title,
  lede,
  dark = false,
}: {
  index: string;
  name: string;
  meta: string;
  title: string;
  lede: string;
  dark?: boolean;
}) {
  return (
    <div>
      <div
        className={`flex items-center gap-3 ${dark ? "text-white/60" : "text-muted-foreground"}`}
      >
        <span className="mono text-xs">{index}</span>
        <span className={`h-px w-10 ${dark ? "bg-white/30" : "bg-foreground/30"}`} />
        <span className="mono text-xs uppercase tracking-[0.18em]">{meta}</span>
      </div>
      <h3
        className={`mt-4 font-display text-5xl leading-[0.98] sm:text-6xl lg:text-7xl ${dark ? "text-[oklch(0.97_0.01_92)]" : "text-foreground"}`}
      >
        <SplitWords text={name} />
      </h3>
      <p
        className={`mt-4 font-display text-2xl italic sm:text-3xl ${dark ? "text-[oklch(0.82_0.05_139)]" : "text-sage-deep"}`}
      >
        {title}
      </p>
      <p
        className={`mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${dark ? "text-white/75" : "text-secondary-foreground"}`}
      >
        {lede}
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Principles                                                        */
/* ---------------------------------------------------------------- */

const PRINCIPLES = [
  [
    "Invariants before features",
    "Decide what must always be true, then build the stage that enforces it.",
  ],
  [
    "Code decides, models judge",
    "Extraction and gates are deterministic. A model is asked one narrow question, with a quote.",
  ],
  [
    "Bounded error",
    "Every batch is re-sampled before release, with a hard ceiling on what can be wrong.",
  ],
  [
    "Measured, never assumed",
    "Blind judges, fixed test suites, and nothing ships if any result gets worse.",
  ],
  [
    "Fallbacks by design",
    "Every path degrades to a labelled, honest answer: never silence, never invention.",
  ],
  [
    "Systems that repair themselves",
    "Watchers, canaries and drills catch the failure before a person has to.",
  ],
];

const TOOLKIT = [
  "Multi-agent orchestration",
  "LLM-as-judge evals",
  "Local LLMs · Ollama",
  "Groq · Gemini free tiers",
  "Claude Code",
  "Embeddings + full-text search",
  "Bitemporal memory",
  "Knowledge graphs",
  "Monte Carlo simulation",
  "Computer vision",
  "Synthetic data",
  "Speech · Parakeet ASR",
  "n8n",
  "FastAPI",
  "Next.js",
  "TiDB",
  "Postgres + RLS",
  "SQLite",
  "Oracle Cloud ARM",
  "GitHub Actions",
  "Vercel",
];

export function PrinciplesBlock() {
  return (
    <div className="relative">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PRINCIPLES.map(([t, d], i) => (
          <motion.div
            key={t}
            initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
            whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            viewport={{ once: true, margin: "-8% 0px" }}
            transition={{ delay: i * 0.07, duration: 0.8, ease: EASE }}
          >
            <Tilt className="glass h-full rounded-3xl p-6" max={5}>
              <div className="relative z-10">
                <span className="mono text-xs text-sage-deep">0{i + 1}</span>
                <h4 className="mt-3 font-display text-2xl text-foreground">{t}</h4>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
            </Tilt>
          </motion.div>
        ))}
      </div>
      <div className="mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
        <div className="marquee-track gap-2">
          {[...TOOLKIT, ...TOOLKIT].map((t, i) => (
            <span key={i} className="mr-2">
              <Chip>{t}</Chip>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* 01 · hey-ample + FORGE                                            */
/* ---------------------------------------------------------------- */

const FADE: CSSProperties = {
  WebkitMaskImage:
    "linear-gradient(100deg, #000 30%, rgba(0,0,0,0.55) 58%, transparent 84%), linear-gradient(180deg, #000 55%, transparent 98%)",
  maskImage:
    "linear-gradient(100deg, #000 30%, rgba(0,0,0,0.55) 58%, transparent 84%), linear-gradient(180deg, #000 55%, transparent 98%)",
  WebkitMaskComposite: "source-in",
  maskComposite: "intersect",
};

/** The live product, shown as a design element: angled, panning, half hidden. */
function HeyAmplePreview() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const pan = useTransform(scrollYProgress, [0, 1], ["12%", "-12%"]);
  const baseY = useTransform(scrollYProgress, [0, 1], [-32, -14]);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18 });
  const sy = useSpring(my, { stiffness: 80, damping: 18 });
  const rotateY = useTransform(
    [baseY, sx] as never,
    ([b, x]: number[]) => (b ?? 0) + (x ?? 0) * 10,
  );
  const rotateX = useTransform(sy, (v) => 9 - v * 8);

  return (
    <div
      ref={ref}
      className="relative h-[380px] sm:h-[500px] lg:h-full lg:min-h-[560px]"
      style={{ perspective: 1600 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <motion.div
        className="absolute left-[2%] top-[6%] w-[160%] sm:w-[130%]"
        style={
          (reduce
            ? {
                ...FADE,
                transform: "rotateY(-22deg) rotateX(9deg) rotateZ(2deg)",
                transformStyle: "preserve-3d",
              }
            : {
                ...FADE,
                x: pan,
                rotateY,
                rotateX,
                rotateZ: 2,
                transformStyle: "preserve-3d",
              }) as never
        }
      >
        <div
          className="overflow-hidden rounded-2xl ring-1 ring-black/10"
          style={{ transform: "translate3d(10%, -10%, -120px)", opacity: 0.85 }}
        >
          <img
            src="/flagship/hey-ample-site.webp"
            alt=""
            width={1512}
            height={809}
            loading="lazy"
            decoding="async"
            className="block w-full"
          />
        </div>
        <div
          className="absolute inset-x-0 top-[24%] overflow-hidden rounded-2xl bg-black ring-1 ring-white/15 shadow-[0_50px_120px_-30px_rgba(20,30,20,0.6)]"
          style={{ transform: "translateZ(60px)" }}
        >
          <div className="flex items-center gap-1.5 bg-[#101110] px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-white/20" />
            <span className="h-2 w-2 rounded-full bg-white/20" />
            <span className="h-2 w-2 rounded-full bg-white/20" />
            <span className="mono ml-3 rounded-md bg-white/10 px-2 py-0.5 text-[10px] text-white/60">
              www.ampletechnologies.co.in
            </span>
          </div>
          <img
            src="/flagship/hey-ample-app.webp"
            alt="hey-ample: find the companies that need what you sell, with proof"
            width={849}
            height={550}
            loading="lazy"
            decoding="async"
            className="block w-full"
          />
        </div>
      </motion.div>

      <div
        className="glass cursor-par absolute bottom-[10%] left-0 z-10 rounded-2xl px-4 py-3"
        style={{ "--d": "-34px" } as CSSProperties}
      >
        <CountUp
          live
          to={1058917}
          className="relative z-10 font-display text-3xl text-foreground"
        />
        <div className="mono relative z-10 text-[0.62rem] uppercase tracking-[0.16em] text-muted-foreground">
          verified on their own domain
        </div>
      </div>
      <div
        className="glass cursor-par mono absolute right-[8%] top-0 z-10 rounded-full px-3 py-1.5 text-[0.68rem] text-foreground"
        style={{ "--d": "26px" } as CSSProperties}
      >
        <span className="live-blink mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-sage-deep" />
        source · quote · date on every fact
      </div>
      <a
        href="https://www.ampletechnologies.co.in"
        target="_blank"
        rel="noreferrer"
        className="glass cursor-par absolute bottom-[2%] right-[14%] z-10 inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-foreground"
        style={{ "--d": "18px" } as CSSProperties}
      >
        Open the live product <ArrowUpRight className="h-4 w-4" />
      </a>
    </div>
  );
}

function HeyAmple() {
  return (
    <article id="hey-ample" className="scroll-mt-24">
      <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div>
          <ChapterHead
            index="01"
            name="hey-ample"
            meta="Ample · Co-founder · Oct 2026 – now"
            title="A lead engine that shows its receipts."
            lede="Describe what you sell; hey-ample reasons about which companies would actually buy it and shows the proof behind every answer: why each company fits, a dated signal, its source and a verbatim quote, and how to reach it. Under it runs FORGE, the engine I built to verify the web one company at a time, and Aladdin before it."
          />
          <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
            {[
              ["Simple", "One line in. A market read, a readiness stage and verified buyers out."],
              [
                "ICP builder",
                "Paste your website; your ideal customer is drafted from your own pages.",
              ],
              [
                "Jedi",
                "Build a precise list with filters and a live count, every filter shown as fits / within 15% / unknown / fails.",
              ],
              [
                "Lead database",
                "Every verified company, searchable by industry, country, size and the words on its own site.",
              ],
            ].map(([t, d]) => (
              <div key={t} className="glass sheen rounded-2xl p-4" onPointerMove={onSheen}>
                <div className="relative z-10 font-display text-xl text-foreground">{t}</div>
                <div className="relative z-10 mt-1 text-sm text-muted-foreground">{d}</div>
              </div>
            ))}
          </div>
        </div>
        <HeyAmplePreview />
      </div>

      <div className="mt-16 grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <Tilt className="glass relative min-h-[440px] overflow-hidden rounded-[2rem]" max={4}>
          <FunnelViz />
        </Tilt>
        <div className="grid gap-8">
          <div>
            <Label>Verification: a company enters only if</Label>
            <ul className="space-y-2 text-sm text-secondary-foreground">
              {[
                "its homepage loads over HTTPS and isn't parked, expired or for sale",
                "the page names the company, and the quote is kept",
                "it answers on its own domain: a redirect to an acquirer means it isn't that company",
                "robots.txt allows reading it",
                "its batch survives a re-sampled audit with a hard 2% ceiling on wrong rows",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sage-deep" />
                  {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              When an audit caught acquired companies slipping through, the check was tightened to
              compare hosts only, 7,588 companies were held back, and the next audit found 0 wrong
              out of 149.
            </p>
          </div>
          <div>
            <Label>Search: the funnel</Label>
            <Pipeline
              steps={[
                "ICP read, with source words",
                "Full-text + embeddings",
                "Top 90 re-read live",
                "LLM judge, one quote each",
                "Final check",
                "Exact fits first",
              ]}
            />
            <p className="mt-4 text-sm text-muted-foreground">
              When a first pass finds fewer than three exact fits, the system reasons about who
              actually buys, rewrites each buyer segment in its own words, leaves out sellers of the
              same product and searches again. On prompts where buyers and products use different
              words, irrelevant results fell from 14% to 7%.
            </p>
            <Label>
              <span className="mt-6 block">Stack</span>
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {[
                "Python",
                "SQLite shards",
                "TiDB",
                "Postgres + RLS",
                "Next.js on Vercel",
                "Oracle Cloud ARM",
                "Self-hosted CI",
                "Groq gpt-oss",
                "Local embeddings",
              ].map((t) => (
                <Chip key={t}>{t}</Chip>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <Stats
          items={[
            { n: 1058917, label: "companies verified on their own domain" },
            { n: 246368, label: "decision-makers named from companies' own pages" },
            { n: 36199, label: "work emails published or confirmed by the mail server" },
            { n: 225, label: "countries covered" },
            {
              n: 73,
              prefix: "+",
              suffix: "%",
              label: "exact-fit leads per search vs. the previous engine",
            },
            { n: 420, suffix: "×", label: "growth in under 40 days, getting more precise" },
          ]}
        />
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href="https://www.ampletechnologies.co.in"
            target="_blank"
            rel="noreferrer"
            className="group inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm text-background transition-transform hover:-translate-y-0.5"
          >
            Try hey-ample{" "}
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
          </a>
        </div>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- */
/* 02 · JARVIS                                                       */
/* ---------------------------------------------------------------- */

const JARVIS_TABS = [
  {
    key: "markets",
    name: "Markets desk",
    body: "Numbers before narratives. 35 global exchanges and indices, NSE indices with P/E, P/B and breadth, IPO subscriptions, quarterly filings and the rupee against 14 currencies, cross-checked within a 0.3% tolerance. Filings pass accounting-consistency checks before any metric is used.",
    facts: [
      "Event-study engine: Brent, VIX and US yields vs. Indian sectors",
      "A relationship is confirmed only at |t| ≥ 2 with n ≥ 30",
      "The statistics compute; the model only interprets. No price predictions, paper only",
    ],
  },
  {
    key: "world",
    name: "Surveillance",
    body: "Live AIS vessel positions mapped against hand-drawn shipping lanes. A 40 km proximity threshold plus speed separates ships in transit from those waiting; anything under about one knot is stationary. Seven chokepoints (Hormuz, Red Sea, Suez, Malacca, Panama, Gibraltar, Bosporus) are checked every three hours and flagged on a move to elevated or high risk, with rule-based implications and the facts attached.",
    facts: [
      "Freshest free imagery picked by location: GOES, Himawari or NOAA-20 VIIRS, timestamped",
      "Satellite orbits, earthquakes, cyclones, wildfires, launches, GPS-interference zones",
      "SKYWATCH: live aircraft and ships on its own MapLibre map",
    ],
  },
  {
    key: "mk",
    name: "MK III · Oracle",
    body: "A configurable personality (sarcasm, humour, bluntness, warmth) on top of a decision engine: Monte Carlo simulation over replies, calls and prospective clients, so a question like 'two clients before this date?' gets a probability and the levers that move it. A separate Oracle agent forecasts and challenges its own conclusions, judged by a different model family.",
    facts: [
      "ORACLE reads ~113 sources into a data lake; new sources earn their place in a 7-day sandbox",
      "Findings are graded a month later against what happened",
      "Model race with fallbacks and an 'always answers' canary",
    ],
  },
  {
    key: "friday",
    name: "FRIDAY",
    body: "The other side of the system. Designed as a close friend: calm, witty and never a yes-woman. She remembers context, draws on a 34-card library of psychology and emotional-intelligence research, and sometimes just listens. Read-only tools by design; anything consequential is handed to Jarvis and needs confirmation.",
    facts: [
      "Five roles: check-in, study partner, life admin, second opinion, culture desk",
      "The interface changes personality with her",
      "Two personalities, one underlying system",
    ],
  },
  {
    key: "dume",
    name: "DUM-E · memory",
    body: "A neural-graph memory links companies, people, investors, signals and outcomes; every business edge needs a source URL and personal facts are kept only when their quote verifies. Bitemporal storage answers what was known, and what was true, on any date. DUM-E checks the whole system every 15 minutes and repairs it.",
    facts: [
      "~80 named health checks; restarts, re-fetches, frees memory",
      "Guarded code fixes on a branch, at most 2 a day, only if every test passes",
      "Every bug fixed becomes a check that catches it next time",
    ],
  },
];

const MARKS = [
  ["v2", "HUD, bitemporal memory, neural graph, model race, DUM-E"],
  ["MK-III", "Echo-free hearing, speaker ID, star-dust core, 727 tests"],
  ["MK-IV", "Quant gate, regime model, 14 intel desks, local mode"],
  ["MK-V", "Eyes, missions, watchers, the always-answers fix"],
  ["MK-VI", "ORACLE, decision engine, SKYWATCH, Parakeet hearing"],
  ["MK-VII", "Iron core: journal, governor, fire drills, NEXUS"],
  ["MK-VIII", "Five pipelines, recall 363 → 75 ms, 1,397 tests"],
];

const JARVIS_CYCLE_MS = 6500;
const JARVIS_SHOTS: Record<string, { name: string; label: string }> = {
  markets: { name: "jarvis-markets", label: "Finance · markets desk" },
  world: { name: "jarvis-globe", label: "Globe · live world layers" },
  mk: { name: "jarvis-graph", label: "Neural graph · knowledge universe" },
  friday: { name: "jarvis-friday", label: "FRIDAY · core" },
  dume: { name: "jarvis-dume", label: "DUM-E · every check, every fix" },
};

function Jarvis() {
  const [tab, setTab] = useState(0);
  const [held, setHeld] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const onScreen = useInView(panel, { margin: "-20% 0px" });
  const reduceMotion = useReducedMotion();
  const auto = onScreen && !held && !reduceMotion;
  useEffect(() => {
    if (!auto) return;
    const t = setTimeout(() => setTab((v) => (v + 1) % JARVIS_TABS.length), JARVIS_CYCLE_MS);
    return () => clearTimeout(t);
  }, [auto, tab]);
  useEffect(() => {
    if (!held) return;
    const t = setTimeout(() => setHeld(false), 20000);
    return () => clearTimeout(t);
  }, [held, tab]);
  const cur = JARVIS_TABS[tab]!;
  const friday = cur.key === "friday";
  return (
    <article id="jarvis" ref={panel} className="scroll-mt-24">
      <div className="glass-dark grain relative overflow-hidden rounded-[2.25rem] p-6 sm:p-10 lg:p-14">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full blur-3xl transition-colors duration-700"
          style={{
            background: friday ? "oklch(0.66 0.062 55 / 0.35)" : "oklch(0.585 0.058 143 / 0.35)",
          }}
        />
        <div className="relative grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-12">
          <div>
            <ChapterHead
              dark
              index="02"
              name="JARVIS"
              meta="Personal AI system · Nov 2026 – now"
              title="Not your regular JARVIS."
              lede="It started as a personal assistant and became a small team of agents on one 16 GB Mac. It tracks global shipping and chokepoints, reads financial markets, runs business simulations, builds its own memory and takes action. It runs on free model tiers and local models, and it tests itself every night."
            />
            <div className="mt-8 flex flex-wrap gap-1.5" role="tablist">
              {JARVIS_TABS.map((t, i) => (
                <button
                  key={t.key}
                  role="tab"
                  aria-selected={i === tab}
                  onClick={() => {
                    setTab(i);
                    setHeld(true);
                  }}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs transition-colors ${
                    i === tab ? "text-foreground" : "text-white/65 hover:text-white"
                  }`}
                >
                  {i === tab ? (
                    <motion.span
                      layoutId="jtab"
                      className="absolute inset-0 rounded-full bg-[oklch(0.96_0.012_92)]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  ) : null}
                  <span className="relative">{t.name}</span>
                  {i === tab && auto ? (
                    <motion.span
                      key={`p-${tab}`}
                      aria-hidden
                      className="absolute inset-x-3 bottom-[3px] h-[2px] origin-left rounded-full bg-sage-deep"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: JARVIS_CYCLE_MS / 1000, ease: "linear" }}
                    />
                  ) : null}
                </button>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={cur.key}
                initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
                transition={{ duration: 0.45, ease: EASE }}
                className="mt-6 min-h-[15rem]"
              >
                <p className="text-sm leading-relaxed text-white/80 sm:text-base">{cur.body}</p>
                <ul className="mt-4 space-y-2">
                  {cur.facts.map((f) => (
                    <li key={f} className="flex gap-2.5 text-sm text-white/70">
                      <span
                        className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${friday ? "bg-clay" : "bg-sage"}`}
                      />
                      {f}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="self-start lg:sticky lg:top-24">
            <Tilt
              className="relative overflow-hidden rounded-2xl border border-white/15 bg-black shadow-[0_40px_100px_-30px_rgba(0,0,0,0.7)]"
              max={5}
            >
              <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[0.04] px-3 py-2">
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="h-2 w-2 rounded-full bg-white/20" />
                <span className="mono ml-3 text-[10px] uppercase tracking-[0.16em] text-white/55">
                  <span
                    className={`live-blink mr-1.5 inline-block h-1.5 w-1.5 rounded-full ${friday ? "bg-clay" : "bg-sage"}`}
                  />
                  {JARVIS_SHOTS[cur.key]?.label}
                </span>
              </div>
              <div className="relative aspect-[4/3]">
                {JARVIS_TABS.map((t) => (
                  <motion.div
                    key={t.key}
                    className="absolute inset-0"
                    initial={false}
                    animate={{
                      opacity: t.key === cur.key ? 1 : 0,
                      scale: t.key === cur.key ? 1 : 1.04,
                    }}
                    transition={{ duration: 0.7, ease: EASE }}
                  >
                    <Shot
                      name={JARVIS_SHOTS[t.key]!.name}
                      alt={`JARVIS ${t.name} dashboard`}
                      sizes="(max-width: 1024px) 100vw, 45vw"
                      className="h-full w-full object-cover object-top"
                    />
                  </motion.div>
                ))}
              </div>
            </Tilt>
            <p className="mono mt-3 text-[0.65rem] uppercase tracking-[0.16em] text-white/40">
              Real screens from the running system
            </p>
          </div>
        </div>

        <div className="relative mt-12">
          <Label dark>Mark by mark</Label>
          <div className="-mx-6 overflow-hidden sm:-mx-10 lg:-mx-14 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
            <div className="marquee-track marquee-marks">
              {[...MARKS, ...MARKS].map(([m, d], i) => (
                <div
                  key={`${m}-${i}`}
                  aria-hidden={i >= MARKS.length}
                  className="mr-2.5 w-[13rem] shrink-0 rounded-2xl border border-white/12 bg-white/[0.04] p-4 transition-colors hover:border-white/30 hover:bg-white/[0.08]"
                >
                  <div className="font-display text-2xl text-[oklch(0.96_0.012_92)]">{m}</div>
                  <div className="mt-1 text-xs leading-snug text-white/60">{d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="relative mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <Stats
            dark
            items={[
              { n: 7, label: "chokepoints re-assessed every 3 hours" },
              { n: 35, label: "global exchanges on the markets desk" },
              { n: 113, label: "sources feeding ORACLE's data lake" },
              { n: 80, prefix: "~", label: "DUM-E health checks every 15 minutes" },
              { n: 1397, label: "automated tests at the MK-VIII merge" },
              { n: 75, suffix: " ms", label: "memory recall, down from 363 ms" },
            ]}
          />
          <div>
            <Label dark>Request path</Label>
            <Pipeline
              dark
              steps={["ear", "voice server", "route", "model race", "tools", "streamed speech"]}
            />
            <Label dark>
              <span className="mt-6 block">Stack</span>
            </Label>
            <div className="flex flex-wrap gap-1.5">
              {[
                "Python",
                "Ollama · qwen3.5:4b",
                "Groq · Gemini",
                "NVIDIA Parakeet",
                "TitaNet speaker ID",
                "Bitemporal SQLite",
                "Neural graph",
                "MapLibre",
                "Tailscale",
              ].map((t) => (
                <span
                  key={t}
                  className="mono rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[0.7rem] text-white/80"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
        <p className="relative mt-12 text-center font-display text-2xl italic text-white/85 sm:text-4xl">
          JARVIS thinks. FRIDAY understands. DUM-E keeps things running.
        </p>
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- */
/* 03 · Ample.Vision                                                 */
/* ---------------------------------------------------------------- */

/** Moving 3D card deck: the centre card faces you, neighbours fan out behind. */
function Coverflow({ items }: { items: { n: string; a: string }[] }) {
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const onScreen = useInView(box, { margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const len = items.length;
  useEffect(() => {
    if (hover || !onScreen || reduce) return;
    const t = setTimeout(() => setActive((v) => (v + 1) % len), 3600);
    return () => clearTimeout(t);
  }, [active, hover, onScreen, reduce, len]);
  return (
    <div
      ref={box}
      className="relative"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div className="relative h-[15rem] sm:h-[24rem] lg:h-[28rem]" style={{ perspective: 1400 }}>
        {items.map((it, i) => {
          let o = i - active;
          if (o > len / 2) o -= len;
          if (o < -len / 2) o += len;
          const abs = Math.abs(o);
          return (
            <motion.button
              key={it.n}
              type="button"
              aria-label={it.a}
              onClick={() => setActive(i)}
              className="absolute left-1/2 top-1/2 aspect-[16/10] w-[78%] overflow-hidden rounded-2xl border border-white/10 bg-[#0d0f0d] shadow-[0_40px_90px_-30px_rgba(20,30,20,0.55)] sm:w-[62%] lg:w-[54%]"
              initial={false}
              animate={{
                x: `calc(-50% + ${o * 62}%)`,
                y: "-50%",
                rotateY: o * -26,
                scale: 1 - abs * 0.14,
                opacity: abs > 2 ? 0 : 1 - abs * 0.28,
                zIndex: 10 - abs,
              }}
              transition={{ type: "spring", stiffness: 140, damping: 22 }}
              style={{ transformStyle: "preserve-3d" }}
            >
              <Shot
                name={it.n}
                alt={it.a}
                sizes="(max-width: 768px) 80vw, 55vw"
                className="h-full w-full object-contain"
              />
              <span
                className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                style={{ background: "rgba(13,15,13,0.45)", opacity: o === 0 ? 0 : 1 }}
              />
            </motion.button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          <motion.p
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35 }}
            className="text-center text-sm text-secondary-foreground"
          >
            {items[active]?.a}
          </motion.p>
        </AnimatePresence>
        <div className="flex gap-1.5">
          {items.map((it, i) => (
            <button
              key={it.n}
              type="button"
              aria-label={`Show ${it.a}`}
              onClick={() => setActive(i)}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i === active ? "w-6 bg-sage-deep" : "w-1.5 bg-foreground/20 hover:bg-foreground/40"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function AmpleVision() {
  return (
    <article id="ample-vision" className="scroll-mt-24">
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <Tilt
          className="glass relative order-2 min-h-[460px] overflow-hidden rounded-[2rem] lg:order-1"
          max={4}
        >
          <ShelfViz />
        </Tilt>
        <div className="order-1 lg:order-2">
          <ChapterHead
            index="03"
            name="Ample.Vision"
            meta="Computer vision · retail · 2026"
            title="Count every shelf with a click."
            lede="It began with my dad wanting to catalogue 192 items in his workshop. It became a retail store's buddy: point a phone at a shelf and the system understands what is actually there, down to the units you can't see."
          />
          <div className="mt-8 grid gap-2.5 sm:grid-cols-2">
            {[
              ["Detect", "Individual products, even on densely packed shelves."],
              ["Identify", "From packaging, text, dimensions and shelf position."],
              ["Map", "Every item pinned to its exact place in a 3D store twin."],
              ["Estimate", "Stock behind the front row, which no photo can see."],
            ].map(([t, d], i) => (
              <motion.div
                key={t}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.6, ease: EASE }}
                className="glass sheen rounded-2xl p-4"
                onPointerMove={onSheen}
              >
                <div className="relative z-10 flex items-baseline gap-2">
                  <span className="mono text-xs text-sage-deep">0{i + 1}</span>
                  <span className="font-display text-xl text-foreground">{t}</span>
                </div>
                <div className="relative z-10 mt-1 text-sm text-muted-foreground">{d}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <div>
          <Label>How do you train a model on what it cannot see?</Label>
          <p className="text-sm leading-relaxed text-secondary-foreground sm:text-base">
            A photograph only captures the front of a shelf. So I rebuilt the store as a 3D digital
            twin, with products at their real dimensions, and generate synthetic shelf scenes across
            arrangements, lighting, camera angles and stock levels. Because the scene is 3D, every
            render comes with ground-truth labels, including the hidden units behind the front row,
            which real photographs can't provide.
          </p>
        </div>
        <div>
          <Label>Training loop</Label>
          <Pipeline
            steps={[
              "3D store twin",
              "Synthetic scenes",
              "Auto ground truth",
              "Train detector",
              "Test on real shelves",
              "Close the sim-to-real gap",
            ]}
          />
          <div className="mt-6 flex flex-wrap gap-1.5">
            {[
              "Dense object detection",
              "Synthetic data",
              "Digital twin",
              "Store map · Today · Insights · 3D aisles",
              "iPhone",
            ].map((t) => (
              <Chip key={t}>{t}</Chip>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-16">
        <Label>Inside Ample.Vision</Label>
        <Coverflow
          items={[
            { n: "vision-twin", a: "Store digital twin: every aisle, bay and shelf as scanned" },
            { n: "vision-today", a: "Today: scans, planned bays and on-shelf rate at a glance" },
            {
              n: "vision-aisles",
              a: "3D aisles: hover any shelf for product, facings and units left",
            },
            {
              n: "vision-insights",
              a: "Insights: what is empty, what it costs and what to change",
            },
            { n: "vision-bay", a: "A scanned bay with per-shelf facings and estimated units" },
          ]}
        />
      </div>
    </article>
  );
}

/* ---------------------------------------------------------------- */
/* Section                                                           */
/* ---------------------------------------------------------------- */

export function FlagshipsSection() {
  return (
    <section id="work" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      <Aurora />
      <div className="section-shell relative z-10">
        <div className="max-w-4xl">
          <p className="eyebrow mb-4">Flagship work</p>
          <h2 className="font-display text-5xl leading-[1.02] text-foreground sm:text-6xl lg:text-8xl">
            <SplitWords text="Guarantees first," />
            <br />
            <motion.span
              initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true }}
              transition={{ delay: 0.25, duration: 1, ease: EASE }}
              className="text-shimmer inline-block pb-[0.1em] pr-[0.1em] italic"
            >
              features second.
            </motion.span>
          </h2>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.8, ease: EASE }}
            className="mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl"
          >
            Every system here follows the same structure: state the invariant, build the stage that
            enforces it, measure it blind, and ship only what the measurement proves.
          </motion.p>
        </div>
        <div className="mt-14">
          <PrinciplesBlock />
        </div>
        <div className="mt-28 space-y-32 sm:mt-36 sm:space-y-44">
          <HeyAmple />
          <Jarvis />
          <AmpleVision />
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- */
/* Research: CrowdSense, IEEE                                        */
/* ---------------------------------------------------------------- */

export function ResearchSection() {
  return (
    <section id="research" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="section-shell">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <p className="eyebrow mb-4">Research · Achievement</p>
            <h2 className="font-display text-5xl leading-[1.02] text-foreground sm:text-6xl lg:text-7xl">
              <SplitWords text="Seeing a crowd before it becomes a crush." />
            </h2>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: EASE }}
              className="glass mt-8 inline-flex items-center gap-3 rounded-2xl px-4 py-3"
            >
              <span className="pulse-dot inline-block h-2.5 w-2.5 rounded-full bg-clay" />
              <span className="text-sm text-foreground">
                Co-authored a research paper on <strong className="font-medium">CrowdSense</strong>,
                presented at an <strong className="font-medium">IEEE conference</strong>.
              </span>
            </motion.div>
            <p className="mt-6 text-base leading-relaxed text-secondary-foreground sm:text-lg">
              Crowd disasters develop in seconds, and a camera feed alone only says what is
              happening now. CrowdSense treats crowd management as a forecasting problem: estimate
              density per zone in real time, predict where it is heading, and act before a zone tips
              over, not after.
            </p>
            <div className="mt-8 space-y-3">
              {[
                [
                  "Adaptive perception",
                  "YOLOv8n counts people in sparse scenes; CSRNet (VGG16, 16.3M params) takes over with density maps when bodies occlude each other.",
                ],
                [
                  "Two horizons",
                  "Dual-horizon LSTM forecasters (5 s tactical, 45 s strategic) with evidential deep learning, so every forecast carries its own uncertainty.",
                ],
                [
                  "From alert to action",
                  "A risk engine scores four tiers across 8 zones and pushes zone-specific instructions, like 'open adjacent exits' or 'hold incoming trains', to Slack the moment a zone turns dangerous.",
                ],
              ].map(([t, d]) => (
                <div key={t} className="glass sheen rounded-2xl p-4" onPointerMove={onSheen}>
                  <div className="relative z-10 font-display text-xl text-foreground">{t}</div>
                  <div className="relative z-10 mt-1 text-sm text-muted-foreground">{d}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Tilt
              className="glass relative aspect-[16/11] overflow-hidden rounded-[2rem] p-2"
              max={4}
            >
              <CrowdViz />
            </Tilt>
            <div className="mt-5">
              <Pipeline
                steps={[
                  "720p feed",
                  "YOLOv8n ⇄ CSRNet",
                  "Zone density",
                  "Evidential LSTM 5 s · 45 s",
                  "4-tier risk",
                  "Evacuation advice",
                ]}
              />
            </div>
            <div className="mt-6">
              <Stats
                items={[
                  { n: 16, suffix: "+", label: "FPS on a CPU, three models in parallel" },
                  { n: 60, suffix: " ms", label: "full pipeline per 720p frame" },
                  { n: 15, label: "metrics stored per zone, per frame" },
                ]}
              />
            </div>
            <a
              href="https://github.com/satvikkrishna/CrowdSense"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm text-foreground underline-offset-4 hover:underline"
            >
              <Github className="h-4 w-4" /> CrowdSense on GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
