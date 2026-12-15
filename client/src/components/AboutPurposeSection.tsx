import { COMPANY_PURPOSE } from "../data/siteContent";
import NumberedCard from "./NumberedCard";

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
          {COMPANY_PURPOSE.pillars.map((pillar) => (
            <NumberedCard key={pillar.number} item={pillar} />
          ))}
        </div>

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
