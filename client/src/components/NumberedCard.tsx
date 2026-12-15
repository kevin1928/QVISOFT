import type { NumberedCardItem } from "../../../shared/types";

interface NumberedCardProps {
  item: NumberedCardItem;
  compact?: boolean;
}

export default function NumberedCard({ item, compact = false }: NumberedCardProps) {
  return (
    <article
      className={`flex h-full flex-col rounded-xl border border-border-subtle bg-surface-white shadow-[0_4px_18px_rgba(26,26,26,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_26px_rgba(26,26,26,0.08)] ${
        compact ? "p-5" : "p-6"
      }`}
    >
      <span className="inline-flex w-fit items-center rounded-lg bg-surface-sand-tint px-2.5 py-1 font-serif text-sm font-bold text-sand-deep">
        {item.number}
      </span>
      <h3 className="mt-3.5 font-sans text-base font-bold leading-snug text-ink-primary sm:text-[17px]">
        {item.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
        {item.description}
      </p>
    </article>
  );
}
