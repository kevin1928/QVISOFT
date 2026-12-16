import { TARGET_AUDIENCE } from "../data/siteContent";
import NumberedCard from "./NumberedCard";
import Reveal from "./Reveal";

export default function TargetAudienceSection() {
  return (
    <section
      id="industries"
      aria-labelledby="industries-heading"
      className="bg-surface-sand-tint py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
              Who We Serve
            </p>
            <h2
              id="industries-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
            >
              Built for Businesses, Campuses &amp; Public Institutions
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-secondary">
            Tailored delivery governance whether you are launching a fast startup MVP or executing a GeM-registered public-sector contract.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {TARGET_AUDIENCE.map((segment, idx) => (
            <Reveal key={segment.number} delayMs={idx * 65} className="h-full">
              <NumberedCard item={segment} compact />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
