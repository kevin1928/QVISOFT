import { useEffect, useState } from "react";
import type { FaqItem } from "../../../shared/types";
import { FALLBACK_FAQS } from "../data/siteContent";
import { api } from "../lib/api";

export default function FaqAccordion() {
  const [faqs, setFaqs] = useState<FaqItem[]>(FALLBACK_FAQS);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadFaqs() {
      try {
        const res = await api.content.getFaqs();
        if (active && res.data.length > 0) {
          setFaqs(res.data);
        }
      } catch {
        // Keep fallback FAQs if offline
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }
    void loadFaqs();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="bg-surface-sand-tint py-16 sm:py-20"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
            Frequently Asked Questions
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
          >
            Clarity Before We Begin
          </h2>
        </div>

        <div className="mt-10 divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface-white shadow-[0_4px_18px_rgba(26,26,26,0.04)]">
          {isLoading ? (
            <div className="space-y-4 p-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-12 animate-pulse rounded-lg bg-surface-sand-tint/60"
                />
              ))}
            </div>
          ) : (
            faqs.map((item, idx) => {
              const isExpanded = openIndex === idx;
              return (
                <div key={item._id || item.question} className="faq-item">
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isExpanded ? null : idx)}
                      className="faq-trigger flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left font-sans text-base font-semibold text-ink-primary transition-colors hover:text-sand-deep focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sand-deep"
                      aria-expanded={isExpanded}
                      aria-controls={`faq-panel-${idx}`}
                      id={`faq-btn-${idx}`}
                    >
                      <span>{item.question}</span>
                      <span
                        aria-hidden="true"
                        className="faq-chevron flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-sand-tint text-sand-deep transition-transform duration-200"
                        style={{
                          transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                        }}
                      >
                        <svg
                          className="h-4 w-4"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </span>
                    </button>
                  </h3>
                  {isExpanded && (
                    <div
                      id={`faq-panel-${idx}`}
                      role="region"
                      aria-labelledby={`faq-btn-${idx}`}
                      className="faq-panel animate-slide-down px-6 pb-5 text-sm leading-relaxed text-ink-secondary"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
