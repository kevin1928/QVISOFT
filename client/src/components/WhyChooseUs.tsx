import { Link } from "react-router-dom";
import { CLIENT_COMMITMENTS, TRUST_METRICS } from "../data/siteContent";
import Reveal from "./Reveal";

interface WhyChooseUsProps {
  showCommitments?: boolean;
  showAboutLink?: boolean;
  variant?: "alabaster" | "sand-tint";
}

export default function WhyChooseUs({
  showCommitments = true,
  showAboutLink = false,
  variant = "alabaster",
}: WhyChooseUsProps) {
  return (
    <section
      id="why-us"
      aria-labelledby="why-us-heading"
      className={`py-16 sm:py-20 ${
        variant === "sand-tint" ? "bg-surface-sand-tint" : "bg-surface-alabaster"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
            Why Choose QviSoft
          </p>
          <h2
            id="why-us-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
          >
            Engineering Reliability You Can Measure
          </h2>
          <p className="mt-3 text-base leading-relaxed text-ink-secondary">
            We pair senior technical ownership with proactive monitoring so your systems stay secure, fast, and audit-ready.
          </p>
        </div>

        {/* Trust Metrics Strip */}
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TRUST_METRICS.map((metric, idx) => (
            <Reveal key={metric.label} delayMs={idx * 75} className="h-full">
              <div className="h-full rounded-xl border border-border-subtle bg-surface-white p-6 shadow-[0_4px_18px_rgba(26,26,26,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(26,26,26,0.09)]">
                <p className="font-serif text-3xl font-bold text-sand-deep sm:text-4xl">
                  {metric.value}
                </p>
                <p className="mt-1.5 font-sans text-base font-bold text-ink-primary">
                  {metric.label}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {metric.detail}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Competitive Advantage / Client Commitments */}
        {showCommitments && (
          <div className="mt-12 border-t border-border-subtle pt-10">
            <div className="mb-6">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-sand-deep">
                Competitive Advantage
              </p>
              <h3 className="mt-1 font-serif text-2xl font-bold text-ink-primary">
                Our Commitments to Every Client
              </h3>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {CLIENT_COMMITMENTS.map((pillar) => (
                <div key={pillar.number} className="flex items-start gap-3.5">
                  <span
                    aria-hidden="true"
                    className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sand-primary/20 text-sand-deep"
                  >
                    <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <div>
                    <h4 className="font-sans text-base font-bold text-ink-primary">
                      {pillar.title}
                    </h4>
                    <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {showAboutLink && (
          <div className="mt-8 flex justify-center">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 rounded-full border border-sand-primary bg-surface-white px-6 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:bg-sand-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
            >
              Read Our Story, Vision &amp; Commitments
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
