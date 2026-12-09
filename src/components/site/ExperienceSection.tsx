import type { ExperienceRow } from "@/lib/portfolio";
import { Reveal, Section, SectionHeading } from "./Reveal";
import { onSheen } from "./fx";

export function ExperienceSection({ heading, items }: { heading: string; items: ExperienceRow[] }) {
  if (items.length === 0) return null;

  return (
    <Section id="experience" className="bg-card/60">
      <SectionHeading title={heading} />
      <div className="relative mt-14 space-y-5 before:absolute before:bottom-4 before:left-[7px] before:top-4 before:w-px before:bg-gradient-to-b before:from-sage-deep before:via-sage before:to-transparent md:before:left-[11px]">
        {items.map((item, index) => (
          <Reveal key={item.id} delay={index * 0.05}>
            <div className="relative pl-8 md:pl-12">
              <span className="pulse-dot absolute left-0 top-9 h-[15px] w-[15px] rounded-full border-2 border-background bg-sage-deep md:left-[4px]" />
              <article
                onPointerMove={onSheen}
                className="glass sheen grid gap-6 rounded-3xl p-6 transition-transform duration-500 hover:-translate-y-1 sm:p-8 md:grid-cols-[16rem_1fr] md:gap-12"
              >
                <div className="relative z-10">
                  <p className="font-display text-2xl text-foreground">{item.company}</p>
                  <p className="mt-1 text-sm text-sage-deep">{item.role}</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
                    {item.period}
                  </p>
                  {item.location ? (
                    <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                      {item.location}
                    </p>
                  ) : null}
                </div>
                <div className="relative z-10">
                  {item.note ? (
                    <p className="mb-4 text-sm italic text-muted-foreground">{item.note}</p>
                  ) : null}
                  <ul className="space-y-3">
                    {item.bullets.map((bullet, i) => (
                      <li
                        key={i}
                        className="flex gap-3 text-base leading-relaxed text-secondary-foreground"
                      >
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
