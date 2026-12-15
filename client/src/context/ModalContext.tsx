import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface ConsultationModalContextValue {
  isOpen: boolean;
  prefillService: string | null;
  openModal: (service?: string) => void;
  closeModal: () => void;
}

const ConsultationModalContext = createContext<
  ConsultationModalContextValue | undefined
>(undefined);

export function ConsultationModalProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefillService, setPrefillService] = useState<string | null>(null);

  const openModal = useCallback((service?: string) => {
    setPrefillService(service || null);
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      prefillService,
      openModal,
      closeModal,
    }),
    [isOpen, prefillService, openModal, closeModal]
  );

  return (
    <ConsultationModalContext.Provider value={value}>
      {children}
    </ConsultationModalContext.Provider>
  );
}

export function useConsultationModal(): ConsultationModalContextValue {
  const ctx = useContext(ConsultationModalContext);
  if (!ctx) {
    throw new Error(
      "useConsultationModal must be used within a ConsultationModalProvider"
    );
  }
  return ctx;
}
