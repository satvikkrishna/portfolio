import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  DEFAULT_SECTION_ORDER,
  SECTION_LABELS,
  experiencesQuery,
  lensQuery,
  pick,
  projectsQuery,
  siteContentQuery,
  type AboutContent,
  type CertificationsContent,
  type ContactContent,
  type ResumeContent,
  type EducationContent,
  type HeroContent,
  type SectionsContent,
} from "@/lib/portfolio";
import { SiteNav } from "@/components/site/SiteNav";
import { Hero } from "@/components/site/Hero";
import { AboutSection } from "@/components/site/AboutSection";
import { ExperienceSection } from "@/components/site/ExperienceSection";
import { ProjectsSection } from "@/components/site/ProjectsSection";
import { SkillsSection } from "@/components/site/SkillsSection";
import { LensSection } from "@/components/site/LensSection";
import { EducationSection } from "@/components/site/EducationSection";
import { ContactSection } from "@/components/site/ContactSection";
import { FlagshipsSection, ResearchSection } from "@/components/site/Flagships";
import type { ExperienceRow, ProjectRow, SkillGroupRow } from "@/lib/portfolio";

/** The résumé on LinkedIn is the source of truth: these override stale CMS values. */
const LINKEDIN_EXPERIENCE: Record<string, Partial<ExperienceRow>> = {
  kukclean: {
    company: "D2C Plant-Based Brand",
    role: "Workflow Designer",
    period: "Jun 2025 – Jul 2025",
    location: "Bengaluru, KA",
    note: "",
    bullets: [
      "Implemented the e-commerce platform and a structured product-information schema for 20+ SKUs, standardising attributes, copy and media.",
      "Built automated, data-driven content and catalogue workflows, and prototyped product-page UIs in Figma from business requirements.",
    ],
  },
};
const LINKEDIN_EDUCATION: Record<string, { detail?: string; period?: string }> = {
  rv: {
    detail: "Bachelor of Engineering (BE), Computer Science and Engineering",
    period: "Sep 2024 – Sep 2028",
  },
  "national public school": { detail: "PCMC", period: "2009 – 2024" },
};

const JARVIS_PROJECT: ProjectRow = {
  id: "jarvis",
  title: "JARVIS",
  subtitle: "Personal AI System · JARVIS, FRIDAY & DUM-E",
  role: "Builder",
  period: "2026",
  summary:
    "A team of agents on one 16 GB Mac that tracks global shipping and chokepoints, reads financial markets, runs business simulations, builds its own memory and repairs itself.",
  bullets: [
    "Surveillance: live AIS vessels against hand-drawn lanes (40 km threshold, under ~1 knot = stationary); 7 chokepoints re-assessed every 3 hours with rule-based implications.",
    "Markets desk: 35 exchanges, NSE breadth, IPOs, filings and INR vs 14 currencies cross-checked within 0.3%; an event-study engine confirms a relationship only at |t| ≥ 2 with n ≥ 30.",
    "MK III personality dials, a Monte Carlo decision engine and an Oracle agent that challenges its own forecasts; FRIDAY, a friend persona with a 34-card psychology library.",
    "Neural-graph + bitemporal memory; DUM-E runs ~80 health checks every 15 minutes and makes at most 2 guarded code fixes a day, only if every test passes (1,397 tests at MK-VIII).",
  ],
  tech: [
    "Python",
    "Ollama",
    "Groq",
    "Gemini",
    "NVIDIA Parakeet",
    "SQLite (bitemporal)",
    "Neural graph",
    "MapLibre",
    "Monte Carlo",
  ],
  github_url: "",
  live_url: "",
  video_url: "",
  cover_url: "/flagship/jarvis-globe-800.webp",
  images: [
    "/flagship/jarvis-globe.webp",
    "/flagship/jarvis-markets.webp",
    "/flagship/jarvis-friday.webp",
    "/flagship/jarvis-graph.webp",
    "/flagship/jarvis-dume.webp",
  ],
  sort_order: -1,
  is_visible: true,
};

const SKILLS: SkillGroupRow[] = [
  {
    name: "GTM engineering",
    items: [
      "Go-to-market strategy",
      "ICP development",
      "Lead qualification",
      "Pipeline building",
      "Data provenance",
      "Enrichment & email-verification waterfalls",
      "Clay",
      "B2B marketing",
      "AI product strategy",
      "Product management",
    ],
  },
  {
    name: "AI systems",
    items: [
      "Multi-agent orchestration",
      "LLM evaluation & blind judges",
      "RAG",
      "Embeddings + full-text search",
      "Structured output",
      "Prompt engineering",
      "Knowledge graphs",
      "Bitemporal memory",
      "Local LLMs · Ollama",
      "Groq · Gemini · Anthropic APIs",
      "Claude Code",
      "Monte Carlo simulation",
      "Speech · Parakeet ASR",
    ],
  },
  {
    name: "Machine learning & vision",
    items: [
      "PyTorch",
      "TensorFlow",
      "scikit-learn",
      "Supervised & unsupervised learning",
      "Neural networks",
      "Feature engineering",
      "Model evaluation",
      "Regularization",
      "Object detection · YOLOv8",
      "Density maps · CSRNet",
      "Evidential LSTM",
      "Synthetic data · Blender",
      "OpenCV",
    ],
  },
  {
    name: "Data & infrastructure",
    items: [
      "Python",
      "SQL",
      "C",
      "FastAPI",
      "asyncio",
      "Pydantic",
      "Playwright",
      "Postgres + RLS",
      "TiDB",
      "SQLite",
      "Supabase",
      "Docker",
      "Oracle Cloud ARM",
      "GitHub Actions",
      "Vercel",
      "Next.js",
      "React",
      "Tailwind CSS",
      "n8n",
    ],
  },
  {
    name: "Design",
    items: ["Figma", "Photoshop", "Lightroom", "Blender", "DaVinci Resolve"],
  },
].map((g, i) => ({ ...g, id: `skill-${i}`, sort_order: i, is_visible: true }));

const CERTIFICATIONS = [
  "Supervised Machine Learning: Regression and Classification — Stanford Online · DeepLearning.AI (Oct 2026)",
  "Advanced Learning Algorithms — DeepLearning.AI (Oct 2026)",
  "Unsupervised Learning, Recommenders, Reinforcement Learning — DeepLearning.AI · Stanford Online (Oct 2026)",
  "Knowledge Management — IIT Kharagpur, NPTEL (Sep 2026)",
  "Data Science for Engineers — IIT Madras, NPTEL (Mar 2026)",
];

const ABOUT_PARAGRAPHS = [
  "I'm Satvik Krishna, co-founder of Ample Technologies, where I work as a GTM engineer, and a Computer Science Engineering student at RV College of Engineering, Bengaluru.",
  "At Ample I build hey-ample, a lead engine that reasons about which companies would actually buy what a founder sells and shows the evidence behind every answer. Underneath it runs FORGE, the verification engine I designed: over a million companies, each checked on its own website, every fact stored with its source and a verbatim quote. Ample.Vision, our retail computer-vision product, counts a whole shelf from one phone photo.",
  "I like problems where evidence matters. The common thread across my work is measurable honesty: multi-agent systems with citation-grounded output, adversarial critics, blind evaluations, and pipelines that refuse to ship what they can't prove.",
  "I also come from the design side, so I care as much about how something feels as whether it works. Outside of code: strength training and running, cars, and cinematography.",
];
const ABOUT_STATS = [
  { label: "Companies verified by FORGE", value: "1058917", suffix: "" },
  { label: "Agents shipped", value: "9", suffix: "+" },
  { label: "Ground-truth claims evaluated", value: "135", suffix: "" },
];

const AMPLE: ExperienceRow = {
  id: "ample",
  company: "Ample",
  role: "GTM Engineer, Co-Founder",
  period: "Oct 2026 – Present",
  location: "Bengaluru, Karnataka, India · Remote",
  note: "Full-time",
  bullets: [
    "Built hey-ample, a lead engine that reasons about who would buy what a founder sells and shows the evidence behind every answer: source, verbatim quote, date and how to reach the company.",
    "Designed FORGE, the verification engine underneath: grew the database more than 420× in under 40 days to 1,058,917 companies, each verified on its own domain, with every batch re-audited against a hard 2% error ceiling.",
    "Took the search from an earlier multi-agent engine (Aladdin) through seven blind-measured iterations: 73% more exact-fit leads per search, and irrelevant results halved by a buyer-reasoning fallback.",
    "Run the whole stack myself: Python workers on Oracle Cloud ARM, TiDB and Postgres with row-level security, Next.js on Vercel, self-hosted CI and LLM judges on free tiers.",
  ],
  sort_order: -1,
  is_visible: true,
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Satvik Krishna — AI Systems, Product & Design Portfolio" },
      {
        name: "description",
        content:
          "Portfolio of Satvik Krishna, Computer Science Engineering student at RV College of Engineering, Bengaluru — multi-agent AI systems, machine learning and product design.",
      },
      { property: "og:title", content: "Satvik Krishna — AI Systems, Product & Design Portfolio" },
      {
        property: "og:description",
        content:
          "Multi-agent AI systems, machine learning and product design work by Satvik Krishna, CSE student at RVCE Bengaluru.",
      },
    ],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  const content = useQuery(siteContentQuery);
  const projects = useQuery(projectsQuery);
  const experiences = useQuery(experiencesQuery);
  const lens = useQuery(lensQuery);

  const site = content.data ?? {};

  const hero = pick<HeroContent>(site, "hero", {
    name: "Satvik Krishna",
    eyebrow: "Bengaluru, India",
    tagline: "Computer Science Engineering · RV College of Engineering",
    kicker: "",
    background_url: "",
    scroll_hint: "Scroll",
    image_fit: "cover",
    focus_x: 50,
    focus_y: 50,
    zoom: 1,
    overlay: 35,
  });

  const resume = pick<ResumeContent>(site, "resume", { label: "", url: "", filename: "" });

  const aboutRaw = pick<AboutContent>(site, "about", {
    heading: "About",
    portrait_url: "",
    paragraphs: [],
    stats: [],
  });
  // CGPA is not on LinkedIn, so it is not shown.
  const about = {
    ...aboutRaw,
    paragraphs: ABOUT_PARAGRAPHS,
    stats: ABOUT_STATS,
  };

  const educationRaw = pick<EducationContent>(site, "education", {
    heading: "Education",
    items: [],
  });
  const education = {
    ...educationRaw,
    items: (educationRaw.items ?? []).map((it) => {
      const key = Object.keys(LINKEDIN_EDUCATION).find((k) => it.school.toLowerCase().includes(k));
      return key ? { ...it, ...LINKEDIN_EDUCATION[key] } : it;
    }),
  };
  const extrasRaw = pick<CertificationsContent>(site, "certifications", {
    heading: "Certifications & Interests",
    certifications: [],
    interests: [],
    languages: [],
  });
  const extras = {
    ...extrasRaw,
    certifications: CERTIFICATIONS,
    interests: ["Building JARVIS, my own personal AI system", ...(extrasRaw.interests ?? [])],
  };
  const contact = pick<ContactContent>(site, "contact", {
    heading: "Let's Connect",
    intro: "",
    cards: [],
  });
  const sections = pick<SectionsContent>(site, "sections", {
    order: DEFAULT_SECTION_ORDER,
    hidden: [],
  });
  const footer = pick<{ left: string; right: string }>(site, "footer", { left: "", right: "" });

  const experienceHeading =
    (site["experience_section"] as { heading?: string } | undefined)?.heading ?? "Experience";
  const projectsMeta = (site["projects_section"] ?? {}) as { heading?: string; intro?: string };
  const skillsHeading =
    (site["skills_section"] as { heading?: string } | undefined)?.heading ?? "Skills";
  const lensMeta = (site["lens"] ?? {}) as { heading?: string; intro?: string };
  const navTitles = (site["section_titles"] ?? {}) as Record<string, string>;

  const cmsProjects = (projects.data ?? []).filter((row) => row.is_visible);
  const visibleProjects = cmsProjects.some((r) => r.title.trim().toLowerCase() === "jarvis")
    ? cmsProjects
    : [JARVIS_PROJECT, ...cmsProjects];
  const cmsExperiences = (experiences.data ?? [])
    .filter((row) => row.is_visible)
    .map((row) => ({ ...row, ...(LINKEDIN_EXPERIENCE[row.company.trim().toLowerCase()] ?? {}) }));
  const visibleExperiences = cmsExperiences.some((r) => r.company.trim().toLowerCase() === "ample")
    ? cmsExperiences
    : [AMPLE, ...cmsExperiences];
  const visibleSkills = SKILLS;
  const visibleLens = (lens.data ?? []).filter((row) => row.is_visible);

  const hasContent: Record<string, boolean> = {
    about: true,
    experience: visibleExperiences.length > 0,
    projects: visibleProjects.length > 0,
    skills: visibleSkills.length > 0,
    lens: visibleLens.length > 0,
    education: (education.items ?? []).length > 0,
    contact: (contact.cards ?? []).length > 0,
  };

  const order = (sections.order?.length ? sections.order : DEFAULT_SECTION_ORDER).filter(
    (id) => !(sections.hidden ?? []).includes(id) && hasContent[id],
  );

  const rendered: Record<string, React.ReactNode> = {
    about: (
      <div key="about">
        <AboutSection about={about} />
        <FlagshipsSection />
        <ResearchSection />
      </div>
    ),
    experience: (
      <ExperienceSection key="experience" heading={experienceHeading} items={visibleExperiences} />
    ),
    projects: (
      <ProjectsSection
        key="projects"
        heading={projectsMeta.heading ?? "Projects"}
        intro={projectsMeta.intro}
        projects={visibleProjects}
      />
    ),
    skills: <SkillsSection key="skills" heading={skillsHeading} groups={visibleSkills} />,
    lens: (
      <LensSection
        key="lens"
        heading={lensMeta.heading ?? "Lens"}
        intro={lensMeta.intro}
        images={visibleLens}
      />
    ),
    education: <EducationSection key="education" education={education} extras={extras} />,
    contact: <ContactSection key="contact" contact={contact} resume={resume} />,
  };

  return (
    <main className="relative">
      <SiteNav
        name={hero.name}
        sections={order.flatMap((id) => {
          const item = { id, label: navTitles[id]?.trim() || SECTION_LABELS[id] || id };
          return id === "about"
            ? [item, { id: "work", label: "Work" }, { id: "research", label: "Research" }]
            : [item];
        })}
      />

      <Hero hero={hero} resume={resume} />
      {order.map((id) => rendered[id])}
      <footer className="border-t border-border py-10">
        <div className="section-shell flex flex-col gap-2 text-xs uppercase tracking-[0.18em] text-muted-foreground sm:flex-row sm:justify-between">
          <span>{footer.left}</span>
          <span>{footer.right}</span>
        </div>
      </footer>
    </main>
  );
}
