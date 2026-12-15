import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";
import { ApiClientError } from "../lib/api";

export default function RegisterPage() {
  const { isAuthenticated, isLoading, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8 || password.length > 72) {
      setError("Password must be between 8 and 72 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        company: company.trim(),
        password,
      });
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to create account right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout
      title="Create Account | QviSoft Technical Services"
      description="Register for a QviSoft Technical Services client account to submit, edit, and track IT project consultations."
    >
      <section className="bg-gradient-to-b from-surface-sand-tint to-surface-alabaster py-14 sm:py-20">
        <div className="mx-auto max-w-md px-4 sm:px-6">
          <div className="rounded-2xl border border-border-subtle bg-surface-white p-6 shadow-[0_10px_30px_rgba(26,26,26,0.07)] sm:p-8">
            <div className="text-center">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
                QviSoft Client Portal
              </p>
              <h1 className="mt-2 font-serif text-3xl font-bold text-ink-primary">
                Create Your Account
              </h1>
              <p className="mt-2 text-sm text-ink-secondary">
                Track project proposals, manage consultations, and collaborate with our engineering team.
              </p>
            </div>

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="mt-6 space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="reg-name"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Full Name <span className="text-sand-deep">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-email"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Work Email <span className="text-sand-deep">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@company.com"
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
                />
              </div>

              <div>
                <label
                  htmlFor="reg-company"
                  className="block text-sm font-semibold text-ink-primary"
                >
                  Organisation / Company
                </label>
                <input
                  id="reg-company"
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Acme Corp"
                  className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="block text-sm font-semibold text-ink-primary"
                  >
                    Password <span className="text-sand-deep">*</span>
                  </label>
                  <input
                    id="reg-password"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars"
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-confirm"
                    className="block text-sm font-semibold text-ink-primary"
                  >
                    Confirm <span className="text-sand-deep">*</span>
                  </label>
                  <input
                    id="reg-confirm"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
                  />
                </div>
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
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-secondary">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-sand-deep hover:underline"
              >
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
