import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { ApiClientError } from "../lib/api";

interface LocationState {
  from?: {
    pathname: string;
    search?: string;
  };
}

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const state = location.state as LocationState | null;
  const redirectTo = state?.from?.pathname
    ? `${state.from.pathname}${state.from.search || ""}`
    : "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to sign in right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout
      title="Admin Portal Sign In | QviSoft Technical Services"
      description="Sign in to the QviSoft Technical Services admin portal to manage consultation requests and portfolio case studies."
    >
      <section className="bg-gradient-to-b from-surface-sand-tint to-surface-alabaster py-14 sm:py-20">
        <div className="mx-auto max-w-md px-4 sm:px-6">
          <div className="rounded-2xl border border-border-subtle bg-surface-white p-6 shadow-[0_10px_30px_rgba(26,26,26,0.07)] sm:p-8">
            <div className="text-center">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
                QviSoft Admin Portal
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold text-ink-primary">
                Welcome Back
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                Sign in to manage your consultation requests and project scope.
              </p>
            </div>

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="mt-6 space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@yourcompany.in"
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center rounded-full bg-sand-primary px-6 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sand-hover disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
              >
                {isSubmitting ? "Signing In..." : "Sign In"}
              </button>
            </form>

            {/* Demo Credentials Quick-Fill (development only) */}
            {import.meta.env.DEV && (
              <div className="mt-6 rounded-xl border border-border-subtle bg-surface-sand-tint/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-sand-deep">
                  Seeded Demo Accounts
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("user@qvisoft.com");
                      setPassword("User@12345");
                    }}
                    className="cursor-pointer rounded-full border border-border-subtle bg-white px-3 py-1 text-xs font-semibold text-ink-primary transition-colors hover:border-sand-primary hover:text-sand-deep"
                  >
                    Fill Client User
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("admin@qvisoft.com");
                      setPassword("Admin@12345");
                    }}
                    className="cursor-pointer rounded-full border border-border-subtle bg-white px-3 py-1 text-xs font-semibold text-ink-primary transition-colors hover:border-sand-primary hover:text-sand-deep"
                  >
                    Fill Admin User
                  </button>
                </div>
              </div>
            )}

            <p className="mt-6 text-center text-sm text-ink-secondary">
              Need an account?{" "}
              <Link
                to="/admin/register"
                className="font-semibold text-sand-deep hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
