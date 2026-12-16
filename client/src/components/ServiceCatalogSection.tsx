import { useEffect, useMemo, useState } from "react";
import type { CatalogIconType, CatalogServiceItem } from "../../../shared/types";
import { FULL_SERVICE_CATALOG } from "../data/siteContent";
import { api } from "../lib/api";
import { useConsultationModal } from "../context/ModalContext";
import Reveal from "./Reveal";

const CATEGORIES = [
  "All",
  "Engineering & QA",
  "Design & Digital Growth",
  "Security & IT Operations",
] as const;

type FilterCategory = (typeof CATEGORIES)[number];

function CatalogIcon({ icon }: { icon: CatalogIconType }) {
  switch (icon) {
    case "globe":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="2" y1="12" x2="22" y2="12" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
        </svg>
      );
    case "smartphone":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="5" y="2" width="14" height="20" rx="2" />
          <line x1="12" y1="18" x2="12.01" y2="18" />
        </svg>
      );
    case "layout":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <line x1="3" y1="9" x2="21" y2="9" />
          <line x1="9" y1="21" x2="9" y2="9" />
        </svg>
      );
    case "palette":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
          <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
          <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
          <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2Z" />
        </svg>
      );
    case "megaphone":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m3 11 18-5v12L3 14v-3Z" />
          <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
        </svg>
      );
    case "search":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      );
    case "shield":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case "bug":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m9 11 3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      );
    case "headset":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
          <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3Z" />
          <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3Z" />
        </svg>
      );
    case "database":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5v14a9 3 0 0 0 18 0V5" />
          <path d="M3 12a9 3 0 0 0 18 0" />
        </svg>
      );
    case "network":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="16" y="16" width="6" height="6" rx="1" />
          <rect x="2" y="16" width="6" height="6" rx="1" />
          <rect x="9" y="2" width="6" height="6" rx="1" />
          <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" />
          <path d="M12 12V8" />
        </svg>
      );
    case "video":
      return (
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="23 7 16 12 23 17 23 7" />
          <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
        </svg>
      );
  }
}

export default function ServiceCatalogSection() {
  const { openModal } = useConsultationModal();
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>("All");
  const [services, setServices] = useState<CatalogServiceItem[]>(FULL_SERVICE_CATALOG);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function loadServices() {
      try {
        const res = await api.content.getServices();
        if (active && res.data.length > 0) {
          setServices(res.data);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load live service catalog."
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }
    void loadServices();
    return () => {
      active = false;
    };
  }, []);

  const filteredServices = useMemo(() => {
    if (selectedCategory === "All") return services;
    return services.filter((item) => item.category === selectedCategory);
  }, [services, selectedCategory]);

  return (
    <section
      id="all-services"
      aria-labelledby="all-services-heading"
      className="bg-surface-sand-tint py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
              Services We Provide
            </p>
            <h2
              id="all-services-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
            >
              End-to-End Digital, Software &amp; IT Capabilities
            </h2>
            <p className="mt-3 text-base leading-relaxed text-ink-secondary">
              Twelve specialized service lines delivered under one accountable technical partner—from websites, mobile apps, and UI/UX to cybersecurity, digitization, and network management.
            </p>
          </div>

          {/* Category Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter services by discipline"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary ${
                    isSelected
                      ? "bg-ink-primary text-white"
                      : "border border-border-subtle bg-surface-white text-ink-primary hover:border-sand-primary hover:text-sand-deep"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
            Showing default service catalog ({error})
          </div>
        )}

        {isLoading ? (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-xl border border-border-subtle bg-surface-white p-6"
              />
            ))}
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="mt-10 rounded-xl border border-border-subtle bg-surface-white p-8 text-center">
            <p className="text-sm font-medium text-ink-secondary">
              No services found in the selected category.
            </p>
          </div>
        ) : (
          <div
            id="service-catalog-grid"
            className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredServices.map((item, idx) => (
              <Reveal key={item.id} delayMs={(idx % 4) * 60} className="h-full">
                <article className="group catalog-card flex h-full flex-col justify-between rounded-xl border border-border-subtle bg-surface-white p-6 shadow-[0_4px_18px_rgba(26,26,26,0.04)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(26,26,26,0.09)]">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-surface-sand-tint text-sand-deep transition-all duration-200 group-hover:scale-105 group-hover:bg-sand-primary group-hover:text-white"
                      >
                      <CatalogIcon icon={item.icon} />
                    </span>
                    <span className="font-serif text-xs font-bold text-sand-deep">
                      {item.number}
                    </span>
                  </div>

                  <h3 className="mt-4 font-sans text-base font-bold text-ink-primary">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-wide text-sand-deep">
                    {item.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-secondary">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-border-subtle pt-3">
                  <button
                    type="button"
                    data-open-consultation
                    onClick={() => openModal(item.title)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded text-xs font-semibold text-ink-primary transition-colors hover:text-sand-deep focus-visible:outline-2 focus-visible:outline-sand-deep"
                  >
                    Inquire about {item.title}
                    <span aria-hidden="true">&rarr;</span>
                  </button>
                </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
