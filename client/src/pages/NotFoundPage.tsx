import { Link } from "react-router-dom";
import Layout from "../components/Layout";

export default function NotFoundPage() {
  return (
    <Layout title="Page Not Found | QviSoft Technical Services">
      <section className="flex min-h-[60vh] items-center justify-center bg-surface-alabaster px-4 py-16">
        <div className="max-w-lg rounded-2xl border border-border-subtle bg-surface-white p-8 text-center shadow-[0_8px_28px_rgba(26,26,26,0.06)]">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
            404 Error
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-ink-primary sm:text-4xl">
            Page Not Found
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            The page you requested does not exist or may have been moved.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-full bg-sand-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sand-hover"
            >
              Return Home
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-full border border-border-subtle bg-white px-6 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:border-sand-primary hover:text-sand-deep"
            >
              Explore Services
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
