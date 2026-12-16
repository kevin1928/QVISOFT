import { Link } from "react-router-dom";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  currentLabel: string;
}

export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  currentLabel,
}: PageHeaderProps) {
  return (
    <section
      aria-label={currentLabel}
      className="border-b border-border-subtle bg-gradient-to-b from-surface-sand-tint to-surface-alabaster py-12 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-4 flex items-center gap-2 text-xs font-medium text-ink-secondary"
        >
          <Link to="/" className="transition-colors hover:text-sand-deep hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink-primary" aria-current="page">
            {currentLabel}
          </span>
        </nav>

        <div className="animate-hero-fade max-w-3xl">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-5xl sm:leading-[1.15]">
            {title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
            {subtitle}
          </p>
        </div>
      </div>
    </section>
  );
}
