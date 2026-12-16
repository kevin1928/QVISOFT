import { PROBLEMS_SOLVED } from "../data/siteContent";
import Reveal from "./Reveal";

export default function ProblemsSolvedSection() {
  return (
    <section
      id="solutions"
      aria-labelledby="solutions-heading"
      className="bg-surface-alabaster py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
            Problems We Solve
          </p>
          <h2
            id="solutions-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
          >
            Practical Fixes for Real Operational Bottlenecks
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            We eliminate technical friction with scoped, measurable solutions designed around how your organisation actually works.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
          {PROBLEMS_SOLVED.map((item, idx) => (
            <Reveal key={item.problem} delayMs={idx * 80} className="h-full">
              <article className="flex h-full flex-col justify-between rounded-xl border border-border-subtle bg-surface-white p-6 shadow-[0_4px_18px_rgba(26,26,26,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(26,26,26,0.08)]">
              <div>
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand-light/35 text-xs font-bold text-sand-deep"
                  >
                    !
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                      Challenge
                    </p>
                    <h3 className="mt-0.5 font-sans text-lg font-bold text-ink-primary">
                      {item.problem}
                    </h3>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-3 border-t border-border-subtle pt-4">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sand-primary text-xs font-bold text-white"
                  >
                    &rarr;
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sand-deep">
                      QviSoft Solution
                    </p>
                    <p className="mt-0.5 font-sans text-base font-semibold text-ink-primary">
                      {item.solution}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                      {item.impact}
                    </p>
                  </div>
                </div>
              </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
