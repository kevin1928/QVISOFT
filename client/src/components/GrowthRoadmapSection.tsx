import { GROWTH_ROADMAP } from "../data/siteContent";
import NumberedCard from "./NumberedCard";
import Reveal from "./Reveal";

export default function GrowthRoadmapSection() {
  return (
    <section
      id="roadmap"
      aria-labelledby="roadmap-heading"
      className="bg-surface-alabaster py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
            Future Goals &amp; Growth Strategy
          </p>
          <h2
            id="roadmap-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
          >
            Built for Long-Term Partnership &amp; Scale
          </h2>
        </div>

        {/* Short Term & Long Term Goals */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[GROWTH_ROADMAP.shortTerm, GROWTH_ROADMAP.longTerm].map((phase) => (
            <article
              key={phase.horizon}
              className="rounded-xl border border-border-subtle bg-surface-white p-6 shadow-[0_4px_18px_rgba(26,26,26,0.04)] sm:p-7"
            >
              <span className="inline-flex rounded-full bg-sand-light/30 px-3 py-1 text-xs font-semibold text-sand-deep">
                {phase.horizon}
              </span>
              <h3 className="mt-3 font-serif text-2xl font-bold text-ink-primary">
                {phase.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-ink-secondary">
                {phase.items.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sand-primary"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        {/* Growth Strategy Drivers */}
        <div className="mt-10">
          <h3 className="font-sans text-sm font-semibold uppercase tracking-[0.16em] text-sand-deep">
            Six Pillars of Sustainable Growth
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GROWTH_ROADMAP.drivers.map((driver, idx) => (
              <Reveal key={driver.number} delayMs={(idx % 3) * 65} className="h-full">
                <NumberedCard item={driver} compact />
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
