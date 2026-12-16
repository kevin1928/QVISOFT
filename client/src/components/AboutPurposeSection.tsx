import { COMPANY_PURPOSE } from "../data/siteContent";
import NumberedCard from "./NumberedCard";
import Reveal from "./Reveal";

export default function AboutPurposeSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="bg-surface-alabaster py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
            Company Purpose, Vision &amp; Mission
          </p>
          <h2
            id="about-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
          >
            {COMPANY_PURPOSE.tagline}
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            {COMPANY_PURPOSE.subtitle}
          </p>
        </div>

        {/* Purpose Pillars (01–03) */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {COMPANY_PURPOSE.pillars.map((pillar, idx) => (
            <Reveal key={pillar.number} delayMs={idx * 75} className="h-full">
              <NumberedCard item={pillar} />
            </Reveal>
          ))}
        </div>

        {/* Collaborative Engineering Team Photo */}
        <Reveal delayMs={100}>
          <div className="mt-8 overflow-hidden rounded-2xl border border-border-subtle bg-surface-white shadow-[0_6px_22px_rgba(26,26,26,0.05)]">
            <div className="grid grid-cols-1 items-center lg:grid-cols-12">
              <div className="aspect-[16/9] w-full overflow-hidden bg-surface-sand-tint lg:col-span-7 lg:aspect-[16/10]">
                <img
                  src="/images/about-team.jpg"
                  alt="QviSoft engineering and design specialists collaborating over system architecture"
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-4 p-6 sm:p-8 lg:col-span-5">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-sand-deep">
                  How We Work Together
                </p>
                <h3 className="font-serif text-2xl font-bold leading-snug text-ink-primary">
                  Direct Access to Engineers, Designers &amp; IT Specialists
                </h3>
                <p className="text-sm leading-relaxed text-ink-secondary">
                  From initial scoping in Valsad to remote deployments across businesses, campuses, and government departments, every engagement is led directly by builders who own the outcome.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Vision & Mission Split */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          <div className="rounded-xl border border-sand-primary/40 bg-surface-white p-6 shadow-[0_4px_18px_rgba(26,26,26,0.04)] sm:p-7">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-sand-deep">
              Our Vision
            </p>
            <p className="mt-2.5 font-serif text-xl font-semibold leading-snug text-ink-primary">
              {COMPANY_PURPOSE.vision}
            </p>
          </div>

          <div className="rounded-xl border border-sand-primary/40 bg-surface-white p-6 shadow-[0_4px_18px_rgba(26,26,26,0.04)] sm:p-7">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-sand-deep">
              Our Mission
            </p>
            <p className="mt-2.5 font-serif text-xl font-semibold leading-snug text-ink-primary">
              {COMPANY_PURPOSE.mission}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
