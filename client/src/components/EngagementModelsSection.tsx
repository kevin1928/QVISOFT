import { ENGAGEMENT_MODELS } from "../data/siteContent";
import { useConsultationModal } from "../context/ModalContext";
import NumberedCard from "./NumberedCard";
import Reveal from "./Reveal";

export default function EngagementModelsSection() {
  const { openModal } = useConsultationModal();

  return (
    <section
      id="engagement"
      aria-labelledby="engagement-heading"
      className="bg-surface-sand-tint py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
              Business &amp; Engagement Models
            </p>
            <h2
              id="engagement-heading"
              className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
            >
              Flexible Commercial Structures That Fit Your Governance
            </h2>
          </div>
          <button
            type="button"
            data-open-consultation
            onClick={() => openModal()}
            className="inline-flex w-fit cursor-pointer items-center gap-2 rounded-full bg-sand-primary px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-sand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
          >
            Request Commercial Proposal
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ENGAGEMENT_MODELS.map((model, idx) => (
            <Reveal key={model.number} delayMs={(idx % 3) * 70} className="h-full">
              <NumberedCard item={model} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
