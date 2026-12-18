import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiClientError } from "../lib/api";

interface LocationState {
  from?: {
    pathname: string;
    search?: string;
  };
}

export default function LoginPage() {
  const { user, isLoading, login } = useAuth();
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

  useEffect(() => {
    document.title = "Admin Sign In | QviSoft Technical Services";
    document
      .querySelector<HTMLMetaElement>('meta[name="description"]')
      ?.setAttribute(
        "content",
        "Secure sign in to the QviSoft Technical Services client request inbox."
      );
  }, []);

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-surface-alabaster px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="h-9 w-9 animate-spin rounded-full border-3 border-sand-primary border-t-transparent" />
          <p className="text-sm font-medium text-ink-secondary">
            Checking your session…
          </p>
        </div>
      </main>
    );
  }

  if (user?.role === "admin") {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const authenticatedUser = await login({
        email: email.trim(),
        password,
      });

      if (authenticatedUser.role !== "admin") {
        setError("This account does not have administrator access.");
        return;
      }

      navigate(redirectTo, { replace: true });
    } catch (loginError) {
      setError(
        loginError instanceof ApiClientError
          ? loginError.message
          : "Unable to sign in. Check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-alabaster px-4 py-10">
      <section
        aria-labelledby="admin-login-title"
        className="w-full max-w-md rounded-2xl border border-border-subtle bg-surface-white p-7 shadow-[0_10px_30px_rgba(26,26,26,0.07)] sm:p-9"
      >
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sand-deep">
            QviSoft Technical Services
          </p>
          <h1
            id="admin-login-title"
            className="mt-3 font-serif text-3xl font-bold text-ink-primary"
          >
            Admin sign in
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-secondary">
            Sign in to review client form submissions and follow up with clients.
          </p>
        </div>

        {user && (
          <p
            role="status"
            className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950"
          >
            Your current account is not an administrator. Sign in with an admin
            account to view client requests.
          </p>
        )}

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="mt-7 space-y-5"
          noValidate
        >
          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-semibold text-ink-primary"
            >
              Administrator email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-ink-primary"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-900"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-full bg-sand-primary px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-sand-hover disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

      </section>
    </main>
  );
}
