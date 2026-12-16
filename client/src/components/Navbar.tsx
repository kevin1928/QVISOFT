import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { NAV_LINKS, SITE_META } from "../data/siteContent";
import { useAuth } from "../context/AuthContext";
import { useConsultationModal } from "../context/ModalContext";

export default function Navbar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { openModal } = useConsultationModal();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const currentPath = pathname.replace(/\/+$/, "") || "/";
  const isActive = (href: string) => {
    const normalized = href.replace(/\/+$/, "") || "/";
    return currentPath === normalized;
  };

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };

    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setDrawerOpen(false);
    navigate("/");
  };

  return (
    <header
      id="site-header"
      className={`sticky top-0 z-40 w-full border-b border-border-subtle/80 bg-surface-alabaster/95 backdrop-blur-md transition-shadow duration-200 ${
        scrolled ? "shadow-sm" : ""
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Lockup */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sand-deep"
          aria-label={`${SITE_META.fullName} Home`}
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0 transition-transform duration-200 group-hover:scale-105"
          >
            <circle cx="22" cy="22" r="11.5" stroke="#1A1A1A" strokeWidth="6.5" />
            <path d="M23.5 28.1L28.1 23.5L39.5 34.9L34.9 39.5Z" fill="#C8A275" />
          </svg>
          <div className="flex flex-col leading-none">
            <span className="font-sans text-[1.25rem] font-bold tracking-tight text-ink-primary">
              {SITE_META.brandName}
            </span>
            <span className="mt-0.5 font-sans text-[11px] font-medium tracking-wide text-ink-secondary">
              {SITE_META.brandSubline}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-4 lg:flex xl:gap-6"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`rounded text-[15px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sand-deep ${
                isActive(link.href)
                  ? "font-bold text-sand-deep"
                  : "font-medium text-ink-primary/85 hover:text-sand-deep"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <div className="ml-1 flex items-center gap-2.5 border-l border-border-subtle pl-4">
            {!isLoading && isAuthenticated && user && (
              <>
                <Link
                  to="/admin"
                  aria-current={isActive("/admin") ? "page" : undefined}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary ${
                    isActive("/admin")
                      ? "border-sand-deep bg-surface-sand-tint text-sand-deep"
                      : "border-border-subtle bg-white text-ink-primary hover:border-sand-primary hover:text-sand-deep"
                  }`}
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sand-primary text-[11px] font-bold text-white">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[110px] truncate">{user.name}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="inline-flex items-center justify-center rounded-full border border-border-subtle bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-ink-primary hover:text-ink-primary cursor-pointer"
                >
                  Logout
                </button>
              </>
            )}

            <button
              type="button"
              data-open-consultation
              onClick={() => openModal()}
              className="inline-flex items-center justify-center rounded-full bg-sand-primary px-5 py-2 text-sm font-semibold text-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:bg-sand-hover hover:shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
            >
              Free Consultation
            </button>
          </div>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          id="mobile-menu-toggle"
          type="button"
          aria-expanded={drawerOpen}
          aria-controls="mobile-drawer"
          aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setDrawerOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-border-subtle bg-white text-ink-primary transition-colors hover:bg-surface-sand-tint lg:hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
        >
          {drawerOpen ? (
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
          ) : (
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
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {drawerOpen && (
        <div
          id="mobile-drawer"
          className="animate-slide-down border-t border-border-subtle bg-surface-alabaster lg:hidden"
          aria-label="Mobile navigation"
        >
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                onClick={() => setDrawerOpen(false)}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`flex min-h-[44px] items-center rounded-lg px-3 text-base transition-colors hover:bg-surface-sand-tint hover:text-sand-deep ${
                  isActive(link.href)
                    ? "bg-surface-sand-tint font-bold text-sand-deep"
                    : "font-medium text-ink-primary"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {!isLoading && isAuthenticated && user && (
              <div className="my-2 space-y-2 border-t border-border-subtle pt-2">
                <Link
                  to="/admin"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-lg bg-surface-sand-tint px-3 text-base font-bold text-sand-deep"
                >
                  <span>Admin Portal ({user.name})</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs uppercase text-ink-primary">
                    {user.role}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="flex min-h-[44px] w-full items-center justify-center rounded-lg border border-border-subtle bg-white px-3 text-sm font-semibold text-ink-primary hover:bg-surface-sand-tint cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            )}

            <button
              type="button"
              data-open-consultation
              onClick={() => {
                setDrawerOpen(false);
                openModal();
              }}
              className="mt-2 flex min-h-[46px] w-full items-center justify-center rounded-full bg-sand-primary px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-sand-hover cursor-pointer"
            >
              Get A Free Consultation
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
