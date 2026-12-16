import type { ServiceItem } from "../../../shared/types";

interface ServiceCardProps {
  service: ServiceItem;
}

export default function ServiceCard({ service }: ServiceCardProps) {
  return (
    <article className="group flex h-full flex-col rounded-xl border border-white/70 bg-surface-white p-6 shadow-[0_6px_24px_rgba(26,26,26,0.08)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_14px_32px_rgba(26,26,26,0.12)]">
      <div className="flex items-center gap-3">
        <span
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-sand-tint text-sand-deep transition-all duration-200 group-hover:scale-105 group-hover:bg-sand-primary group-hover:text-white"
          aria-hidden="true"
        >
          {service.icon === "server" && (
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="3" width="20" height="8" rx="2" />
              <rect x="2" y="13" width="20" height="8" rx="2" />
              <line x1="6" y1="7" x2="6.01" y2="7" />
              <line x1="6" y1="17" x2="6.01" y2="17" />
              <line x1="10" y1="7" x2="18" y2="7" />
              <line x1="10" y1="17" x2="18" y2="17" />
            </svg>
          )}
          {service.icon === "cloud" && (
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
            </svg>
          )}
          {service.icon === "shield" && (
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          )}
          {service.icon === "code" && (
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m9 10-3 2 3 2" />
              <path d="m15 10 3 2-3 2" />
              <line x1="12.5" y1="9" x2="11.5" y2="15" />
            </svg>
          )}
        </span>
        <h3 className="font-sans text-[17px] font-bold leading-snug text-ink-primary">
          {service.title}
        </h3>
      </div>

      <p className="mt-3.5 text-sm leading-relaxed text-ink-secondary">
        {service.description}
      </p>

      <ul className="mt-4 space-y-2 pt-1 text-sm font-medium text-ink-primary">
        {service.bullets.map((bullet) => (
          <li key={bullet} className="flex items-start gap-2.5">
            <span
              aria-hidden="true"
              className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sand-primary"
            />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
