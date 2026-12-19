import { Link } from "react-router-dom";
import { CONTACT_DETAILS, NAV_LINKS, SITE_META } from "../data/siteContent";

export default function Footer() {
  return (
    <footer className="bg-taupe-footer text-ink-primary">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3">
          {/* Column 1: Quick Links */}
          <div>
            <h2 className="font-sans text-base font-bold text-ink-primary">
              Quick Links
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm font-medium text-ink-primary/85">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    to={link.href}
                    className="rounded transition-colors hover:text-ink-primary hover:underline focus-visible:outline-2 focus-visible:outline-ink-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/terms"
                  className="rounded transition-colors hover:text-ink-primary hover:underline focus-visible:outline-2 focus-visible:outline-ink-primary"
                >
                  Terms of Service (Draft)
                </Link>
              </li>
              <li>
                <Link
                  to="/services#industries"
                  className="rounded transition-colors hover:text-ink-primary hover:underline focus-visible:outline-2 focus-visible:outline-ink-primary"
                >
                  Who We Serve
                </Link>
              </li>
              <li>
                <Link
                  to="/process#engagement"
                  className="rounded transition-colors hover:text-ink-primary hover:underline focus-visible:outline-2 focus-visible:outline-ink-primary"
                >
                  Engagement Models
                </Link>
              </li>
              <li>
                <Link
                  to="/contact#faq"
                  className="rounded transition-colors hover:text-ink-primary hover:underline focus-visible:outline-2 focus-visible:outline-ink-primary"
                >
                  FAQ
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Contact Info */}
          <div>
            <h2 className="font-sans text-base font-bold text-ink-primary">
              Contact Info
            </h2>
            <ul className="mt-3 space-y-2 text-sm font-medium text-ink-primary/85">
              <li>
                <a
                  href={CONTACT_DETAILS.phoneHref}
                  className="transition-colors hover:text-ink-primary hover:underline"
                >
                  {CONTACT_DETAILS.phone}
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_DETAILS.emailHref}
                  className="transition-colors hover:text-ink-primary hover:underline"
                >
                  {CONTACT_DETAILS.email}
                </a>
              </li>
              <li>{CONTACT_DETAILS.website}</li>
              <li>{CONTACT_DETAILS.location}</li>
            </ul>
          </div>

          {/* Column 3: Social Media */}
          <div className="sm:col-span-2 md:col-span-1 md:justify-self-end">
            <h2 className="font-sans text-base font-bold text-ink-primary">
              Social Media
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <Link
                to="/contact#contact"
                aria-label="QviSoft on X"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#2A241E] text-white transition-colors hover:bg-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Link>
              <Link
                to="/contact#contact"
                aria-label="QviSoft on LinkedIn"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#2A241E] text-white transition-colors hover:bg-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                </svg>
              </Link>
              <Link
                to="/contact#contact"
                aria-label="QviSoft on Instagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#2A241E] text-white transition-colors hover:bg-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </Link>
              <Link
                to="/contact#contact"
                aria-label="QviSoft on YouTube"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#2A241E] text-white transition-colors hover:bg-ink-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.2 28.6 28.6 0 0 0 2 12a28.6 28.6 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.6 28.6 0 0 0 22 12a28.6 28.6 0 0 0-.42-4.81ZM10 15V9l5.2 3L10 15Z" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-ink-primary/15 pt-6 text-center text-xs font-medium text-ink-primary/80">
          &copy; {SITE_META.copyrightYear} {SITE_META.fullName}. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
}
