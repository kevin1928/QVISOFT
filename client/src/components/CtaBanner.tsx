import { Link } from "react-router-dom";
import { useConsultationModal } from "../context/ModalContext";

interface CtaBannerProps {
  title?: string;
  description?: string;
}

export default function CtaBanner({
  title = "Ready to Build Dependable Technology?",
  description = "Schedule a free technical consultation to discuss your website, custom software, cybersecurity, or ongoing IT support requirements.",
}: CtaBannerProps) {
  const { openModal } = useConsultationModal();

  return (
    <section
      aria-label="Consultation Call to Action"
      className="bg-sand-primary py-14 sm:py-16"
    >
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-ink-primary sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-primary/85 sm:text-base">
            {description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-open-consultation
            onClick={() => openModal()}
            className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-ink-primary px-6 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#2E2924] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
          >
            Get A Free Consultation
          </button>
          <Link
            to="/contact"
            className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-ink-primary/25 bg-surface-white px-6 py-3 font-sans text-sm font-semibold text-ink-primary transition-colors hover:bg-surface-alabaster focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
