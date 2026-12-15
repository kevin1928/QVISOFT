import { WORK_PROCESS } from "../data/siteContent";

export default function WorkProcessSection() {
  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="bg-surface-alabaster py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
            Our Work Process
          </p>
          <h2
            id="process-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
          >
            Seven Clear Stages From Discovery to Maintenance
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            Predictable milestone execution with transparent reviews at every step—so launches stay on schedule and on budget.
          </p>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {WORK_PROCESS.map((step) => (
            <li
              key={step.number}
              className="flex flex-col rounded-xl border border-border-subtle bg-surface-white p-5 shadow-[0_4px_16px_rgba(26,26,26,0.04)]"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-sand-primary font-sans text-xs font-bold text-white">
                {step.number}
              </span>
              <h3 className="mt-3.5 font-sans text-base font-bold text-ink-primary">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
