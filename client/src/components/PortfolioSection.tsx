import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CaseStudy } from "../../../shared/types";
import { FALLBACK_CASE_STUDIES } from "../data/siteContent";
import { api } from "../lib/api";
import { useConsultationModal } from "../context/ModalContext";
import Reveal from "./Reveal";
import Tilt3D from "./Tilt3D";

interface PortfolioSectionProps {
  variant?: "alabaster" | "sand-tint";
  showPortfolioLink?: boolean;
}

export default function PortfolioSection({
  variant = "sand-tint",
  showPortfolioLink = false,
}: PortfolioSectionProps) {
  const { openModal } = useConsultationModal();
  const [studies, setStudies] = useState<CaseStudy[]>(FALLBACK_CASE_STUDIES);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadCaseStudies() {
      try {
        const res = await api.content.getCaseStudies();
        if (active) {
          setStudies(res.data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not fetch portfolio case studies."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }
    void loadCaseStudies();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="portfolio"
      aria-labelledby="portfolio-heading"
      className={`py-16 sm:py-20 ${
        variant === "alabaster" ? "bg-surface-alabaster" : "bg-surface-sand-tint"
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
              Case Studies &amp; Portfolio
            </p>
            <h2
              id="portfolio-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
            >
              Proven Outcomes Across Industries
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {showPortfolioLink && (
              <Link
                to="/portfolio"
                className="inline-flex w-fit items-center gap-2 rounded-full border border-border-subtle bg-white px-5 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:border-sand-primary hover:text-sand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
              >
                View Portfolio Page
              </Link>
            )}
            <button
              type="button"
              data-open-consultation
              onClick={() => openModal()}
              className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full border border-sand-primary bg-white px-5 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:bg-sand-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
            >
              Discuss Your Project
              <span aria-hidden="true">&rarr;</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            Showing cached case studies ({error})
          </div>
        )}

        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="h-80 animate-pulse rounded-xl border border-border-subtle bg-surface-white p-6"
              />
            ))}
          </div>
        ) : studies.length === 0 ? (
          <div className="mt-10 rounded-xl border border-border-subtle bg-surface-white p-8 text-center">
            <p className="text-sm font-medium text-ink-secondary">
              No case studies are currently published.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {studies.map((study, idx) => (
              <Reveal key={study._id || study.id} delayMs={idx * 90} className="h-full">
                <Tilt3D className="h-full" maxTiltDeg={5}>
                  <article className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border-subtle bg-surface-white shadow-[0_6px_22px_rgba(26,26,26,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_14px_34px_rgba(26,26,26,0.10)]">
                    <div>
                      {study.image && (
                        <div className="aspect-[16/9] w-full overflow-hidden border-b border-border-subtle bg-surface-sand-tint">
                          <img
                            src={study.image}
                            alt={`${study.title} — ${study.client}`}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="p-6 pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex rounded-full bg-sand-light/30 px-3 py-1 text-xs font-semibold text-sand-deep">
                            {study.category}
                          </span>
                          <span className="text-xs font-medium text-ink-secondary">
                            {study.client}
                          </span>
                        </div>

                        <h3 className="mt-4 font-sans text-lg font-bold leading-snug text-ink-primary">
                          {study.title}
                        </h3>

                        <dl className="mt-4 space-y-3 text-sm leading-relaxed text-ink-secondary">
                          <div>
                            <dt className="font-semibold text-ink-primary">Challenge</dt>
                            <dd className="mt-0.5">{study.challenge}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-ink-primary">Solution</dt>
                            <dd className="mt-0.5">{study.solution}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="mx-6 mb-6 mt-5 border-t border-border-subtle pt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-sand-deep">
                        Measured Impact
                      </p>
                      <p className="mt-1 text-sm font-bold text-ink-primary">
                        {study.outcome}
                      </p>
                    </div>
                  </article>
                </Tilt3D>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
