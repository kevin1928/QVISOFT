import { useEffect, useRef } from "react";
import { useConsultationModal } from "../context/ModalContext";
import ConsultationForm from "./ConsultationForm";

export default function ConsultationModal() {
  const { isOpen, prefillService, closeModal } = useConsultationModal();
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      id="consultation-modal"
      aria-labelledby="consultation-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        closeModal();
      }}
      onClose={() => {
        if (isOpen) {
          closeModal();
        }
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          closeModal();
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-xl rounded-2xl border border-border-subtle bg-surface-alabaster p-0 text-ink-primary shadow-2xl"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-sand-deep">
              Free Architecture &amp; IT Review
            </p>
            <h2
              id="consultation-modal-title"
              className="mt-1 font-serif text-2xl font-bold text-ink-primary"
            >
              Schedule Your Consultation
            </h2>
          </div>
          <button
            type="button"
            id="close-consultation-modal"
            aria-label="Close consultation modal"
            onClick={closeModal}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-white text-ink-primary transition-colors hover:bg-surface-sand-tint focus-visible:outline-2 focus-visible:outline-ink-primary"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="mt-5">
          {isOpen && (
            <ConsultationForm
              key={prefillService || "general"}
              formId="modal-consultation-form"
              submitLabel="Send Consultation Request"
              prefillService={prefillService}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
