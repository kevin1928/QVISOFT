import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error("[ErrorBoundary]", error, info);
    }
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-surface-alabaster px-4 text-center">
          <div className="max-w-md rounded-2xl border border-border-subtle bg-surface-white p-8 shadow-[0_8px_28px_rgba(26,26,26,0.06)]">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
              Application Error
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-ink-primary">
              Something went wrong
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              An unexpected error occurred while rendering this view. Please reload the page to continue.
            </p>
            <a
              href="/"
              className="mt-6 inline-flex items-center justify-center rounded-full bg-sand-primary px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sand-hover"
            >
              Return Home
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
