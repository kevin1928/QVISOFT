import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import type {
  ConsultationRecord,
  ConsultationStatus,
  CreateAdminPayload,
} from "@shared/types";
import { useAuth } from "../context/AuthContext";
import { ApiClientError, api } from "../lib/api";

const PAGE_SIZE = 25;

const STATUS_FILTERS: Array<"all" | ConsultationStatus> = [
  "all",
  "new",
  "in-review",
  "scheduled",
  "archived",
];

const STATUS_LABELS: Record<"all" | ConsultationStatus, string> = {
  all: "All requests",
  new: "New",
  "in-review": "In review",
  scheduled: "Scheduled",
  archived: "Archived",
};

const STATUS_BADGES: Record<ConsultationStatus, string> = {
  new: "border-sky-200 bg-sky-50 text-sky-900",
  "in-review": "border-amber-200 bg-amber-50 text-amber-900",
  scheduled: "border-emerald-200 bg-emerald-50 text-emerald-900",
  archived: "border-stone-200 bg-stone-100 text-stone-700",
};

function formatSubmittedDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function getEmailHref(record: ConsultationRecord): string {
  const subject = encodeURIComponent(
    `Following up on your QviSoft ${record.service} request`
  );
  const body = encodeURIComponent(
    `Hello ${record.name},\n\nThank you for contacting QviSoft Technical Services about ${record.service}. I’m following up on your request.\n\n`
  );

  return `mailto:${record.email}?subject=${subject}&body=${body}`;
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<
    "all" | ConsultationStatus
  >("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<ConsultationStatus>("new");
  const [editNotes, setEditNotes] = useState("");
  const [isAdminFormOpen, setIsAdminFormOpen] = useState(false);
  const [isCreatingAdmin, setIsCreatingAdmin] = useState(false);
  const [adminName, setAdminName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminPasswordConfirmation, setAdminPasswordConfirmation] = useState("");
  const [adminFeedback, setAdminFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    document.title = "Client Requests | QviSoft Technical Services";
  }, []);

  const fetchConsultations = useCallback(
    async (targetPage = 1) => {
      setIsLoading(true);
      setListError(null);
      setNotice(null);

      try {
        const response = await api.consultations.list(
          statusFilter,
          targetPage,
          PAGE_SIZE
        );

        if (targetPage > 1 && response.data.length === 0) {
          setHasNextPage(false);
          setNotice({ type: "success", text: "You’ve reached the end of the requests." });
          return;
        }

        setConsultations(response.data);
        setPage(targetPage);
        setHasNextPage(response.data.length === PAGE_SIZE);
      } catch (error) {
        setListError(
          error instanceof ApiClientError
            ? error.message
            : "Could not load client requests. Please try again."
        );
      } finally {
        setIsLoading(false);
      }
    },
    [statusFilter]
  );

  useEffect(() => {
    void fetchConsultations(1);
  }, [fetchConsultations]);

  const visibleConsultations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return consultations;

    return consultations.filter((record) =>
      [
        record.name,
        record.email,
        record.company,
        record.service,
        record.message,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [consultations, search]);

  const startManaging = (record: ConsultationRecord) => {
    setEditingId(record._id);
    setEditStatus(record.status);
    setEditNotes(record.notes || "");
    setNotice(null);
  };

  const saveFollowUp = async (record: ConsultationRecord) => {
    setIsSaving(true);
    setNotice(null);

    try {
      const response = await api.consultations.update(record._id, {
        status: editStatus,
        notes: editNotes,
      });

      setConsultations((current) => {
        const updated = current.map((item) =>
          item._id === record._id ? response.data : item
        );
        return statusFilter === "all"
          ? updated
          : updated.filter((item) => item.status === statusFilter);
      });
      setEditingId(null);
      setNotice({ type: "success", text: "Follow-up details saved." });
    } catch (error) {
      setNotice({
        type: "error",
        text:
          error instanceof ApiClientError
            ? error.message
            : "Could not save follow-up details. Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const createAdmin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAdminFeedback(null);

    const payload: CreateAdminPayload = {
      name: adminName.trim(),
      email: adminEmail.trim(),
      password: adminPassword,
    };

    if (payload.name.length < 2) {
      setAdminFeedback({ type: "error", text: "Name must be at least 2 characters." });
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(payload.email)) {
      setAdminFeedback({ type: "error", text: "Enter a valid email address." });
      return;
    }
    if (payload.password.length < 12 || payload.password.length > 72) {
      setAdminFeedback({
        type: "error",
        text: "Admin password must be between 12 and 72 characters.",
      });
      return;
    }
    if (payload.password !== adminPasswordConfirmation) {
      setAdminFeedback({ type: "error", text: "Passwords do not match." });
      return;
    }

    setIsCreatingAdmin(true);
    try {
      await api.auth.createAdmin(payload);
      setAdminName("");
      setAdminEmail("");
      setAdminPassword("");
      setAdminPasswordConfirmation("");
      setAdminFeedback({
        type: "success",
        text: "Administrator account created. They can now sign in at /admin/login.",
      });
    } catch (error) {
      setAdminFeedback({
        type: "error",
        text:
          error instanceof ApiClientError
            ? error.message
            : "Could not create the administrator account. Please try again.",
      });
    } finally {
      setIsCreatingAdmin(false);
    }
  };

  const toggleAdminForm = () => {
    if (isAdminFormOpen) {
      setAdminPassword("");
      setAdminPasswordConfirmation("");
    }
    setAdminFeedback(null);
    setIsAdminFormOpen(!isAdminFormOpen);
  };

  return (
    <div className="min-h-screen bg-surface-alabaster">
      <a
        href="#requests"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-white"
      >
        Skip to client requests
      </a>

      <header className="border-b border-border-subtle bg-surface-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-5">
            <div className="leading-tight">
              <span className="block font-serif text-xl font-bold text-ink-primary">
                QviSoft
              </span>
              <span className="block text-xs text-ink-secondary">
                Technical Services
              </span>
            </div>
            <span className="rounded-full bg-surface-sand-tint px-3 py-1 text-xs font-semibold text-sand-deep">
              Admin inbox
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
            <div className="text-sm sm:text-right">
              <p className="font-semibold text-ink-primary">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs text-ink-secondary">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void logout()}
              className="cursor-pointer rounded-full border border-border-subtle bg-white px-4 py-2 text-sm font-semibold text-ink-primary transition-colors hover:border-sand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main id="requests" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <section aria-labelledby="inbox-title">
          <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-sand-deep">
                Client follow-up
              </p>
              <h1
                id="inbox-title"
                className="mt-2 font-serif text-3xl font-bold text-ink-primary sm:text-4xl"
              >
                Client requests
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-secondary">
                Review the information clients submitted, contact them by email,
                and keep private notes on your follow-up.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-expanded={isAdminFormOpen}
                onClick={toggleAdminForm}
                disabled={isCreatingAdmin}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-ink-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-ink-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
              >
                {isAdminFormOpen ? "Close" : "Add administrator"}
              </button>
              <button
                type="button"
                onClick={() => void fetchConsultations(page)}
                disabled={isLoading}
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-surface-white px-4 py-2 text-sm font-semibold text-ink-primary transition-colors hover:border-sand-primary disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
              >
                {isLoading ? "Refreshing…" : "Refresh requests"}
              </button>
            </div>
          </div>

          {isAdminFormOpen && (
            <form
              id="add-admin-form"
              onSubmit={(event) => void createAdmin(event)}
              className="mt-6 rounded-2xl border border-border-subtle bg-surface-white p-5 shadow-[0_4px_18px_rgba(26,26,26,0.04)] sm:p-6"
              noValidate
            >
              <div>
                <h2 className="font-serif text-xl font-bold text-ink-primary">
                  Add an administrator
                </h2>
                <p className="mt-1 text-sm leading-6 text-ink-secondary">
                  Create a secure admin account for a trusted teammate. Set a
                  12-character minimum password and share it with them privately.
                </p>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-semibold text-ink-primary">Full name</span>
                  <input
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={80}
                    value={adminName}
                    onChange={(event) => setAdminName(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-ink-primary">Email</span>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={120}
                    value={adminEmail}
                    onChange={(event) => setAdminEmail(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-ink-primary">
                    Temporary password
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={12}
                    maxLength={72}
                    value={adminPassword}
                    onChange={(event) => setAdminPassword(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
                  />
                </label>
                <label className="block">
                  <span className="text-sm font-semibold text-ink-primary">
                    Confirm password
                  </span>
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={12}
                    maxLength={72}
                    value={adminPasswordConfirmation}
                    onChange={(event) => setAdminPasswordConfirmation(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
                  />
                </label>
              </div>
              {adminFeedback && (
                <p
                  role={adminFeedback.type === "error" ? "alert" : "status"}
                  className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
                    adminFeedback.type === "success"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-red-200 bg-red-50 text-red-900"
                  }`}
                >
                  {adminFeedback.text}
                </p>
              )}
              <div className="mt-4 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={toggleAdminForm}
                  disabled={isCreatingAdmin}
                  className="cursor-pointer rounded-full border border-border-subtle bg-white px-4 py-2 text-sm font-semibold text-ink-primary hover:border-sand-primary disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreatingAdmin}
                  className="cursor-pointer rounded-full bg-sand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-sand-hover disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
                >
                  {isCreatingAdmin ? "Creating account…" : "Create admin account"}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div
              aria-label="Filter requests by status"
              className="flex flex-wrap gap-2"
            >
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  aria-pressed={statusFilter === status}
                  onClick={() => {
                    setStatusFilter(status);
                    setPage(1);
                    setEditingId(null);
                  }}
                  className={`cursor-pointer rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep ${
                    statusFilter === status
                      ? "bg-ink-primary text-white"
                      : "border border-border-subtle bg-surface-white text-ink-secondary hover:border-sand-primary hover:text-ink-primary"
                  }`}
                >
                  {STATUS_LABELS[status]}
                </button>
              ))}
            </div>

            <label className="block w-full lg:max-w-sm">
              <span className="sr-only">Search client requests</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, service, or message"
                className="w-full rounded-xl border border-border-subtle bg-surface-white px-4 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/70 focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-secondary">
            <p aria-live="polite">
              {isLoading
                ? "Loading requests…"
                : `Showing ${visibleConsultations.length} of ${consultations.length} requests on page ${page}`}
            </p>
            <p>Newest submissions appear first.</p>
          </div>

          {notice && (
            <div
              role="status"
              className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
                notice.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-red-200 bg-red-50 text-red-900"
              }`}
            >
              {notice.text}
            </div>
          )}

          {listError && (
            <div
              role="alert"
              className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
            >
              <span>{listError}</span>
              <button
                type="button"
                onClick={() => void fetchConsultations(page)}
                className="cursor-pointer rounded-full bg-white px-4 py-1.5 text-xs font-bold text-red-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              >
                Try again
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="mt-6 space-y-4" aria-label="Loading client requests">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-52 animate-pulse rounded-2xl border border-border-subtle bg-surface-white"
                />
              ))}
            </div>
          ) : visibleConsultations.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-border-subtle bg-surface-white px-6 py-14 text-center">
              <h2 className="font-serif text-xl font-bold text-ink-primary">
                {consultations.length === 0
                  ? "No client requests in this view"
                  : "No matching requests"}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-secondary">
                {consultations.length === 0
                  ? "New submissions from the website contact form will appear here."
                  : "Try another search term or clear the search field."}
              </p>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-4 cursor-pointer rounded-full border border-border-subtle px-4 py-2 text-sm font-semibold text-ink-primary hover:border-sand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {visibleConsultations.map((record) => {
                const isManaging = editingId === record._id;

                return (
                  <article
                    key={record._id}
                    className="rounded-2xl border border-border-subtle bg-surface-white p-5 shadow-[0_4px_18px_rgba(26,26,26,0.04)] sm:p-6"
                  >
                    <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-serif text-xl font-bold text-ink-primary">
                            {record.name}
                          </h2>
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold capitalize ${
                              STATUS_BADGES[record.status]
                            }`}
                          >
                            {STATUS_LABELS[record.status]}
                          </span>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-secondary">
                          <a
                            href={`mailto:${record.email}`}
                            className="break-all font-semibold text-sand-deep underline decoration-sand-light underline-offset-2 hover:text-ink-primary focus-visible:rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
                          >
                            {record.email}
                          </a>
                          {record.company && <span>{record.company}</span>}
                          <time dateTime={record.createdAt}>
                            Submitted {formatSubmittedDate(record.createdAt)}
                          </time>
                        </div>

                        <div className="mt-4">
                          <p className="text-xs font-bold uppercase tracking-wide text-sand-deep">
                            Service requested
                          </p>
                          <p className="mt-1 text-sm font-semibold text-ink-primary">
                            {record.service}
                          </p>
                        </div>

                        <div className="mt-4 rounded-xl bg-surface-alabaster p-4 sm:p-5">
                          <p className="text-xs font-bold uppercase tracking-wide text-sand-deep">
                            Client message
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-ink-primary">
                            {record.message}
                          </p>
                        </div>

                        {record.notes && !isManaging && (
                          <div className="mt-3 rounded-xl border border-sand-light/60 bg-surface-sand-tint/60 p-4">
                            <p className="text-xs font-bold uppercase tracking-wide text-sand-deep">
                              Private follow-up notes
                            </p>
                            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink-primary">
                              {record.notes}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:w-44 lg:flex-col">
                        <a
                          href={getEmailHref(record)}
                          className="inline-flex min-h-11 items-center justify-center rounded-full bg-sand-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-sand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
                        >
                          Email client
                        </a>
                        <button
                          type="button"
                          onClick={() =>
                            isManaging
                              ? setEditingId(null)
                              : startManaging(record)
                          }
                          aria-expanded={isManaging}
                          className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border border-border-subtle bg-white px-5 py-2.5 text-sm font-semibold text-ink-primary transition-colors hover:border-sand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
                        >
                          {isManaging ? "Close follow-up" : "Manage follow-up"}
                        </button>
                      </div>
                    </div>

                    {isManaging && (
                      <div className="mt-5 border-t border-border-subtle pt-5">
                        <div className="grid gap-4 md:grid-cols-[minmax(12rem,0.7fr)_minmax(0,1.3fr)]">
                          <label className="block">
                            <span className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
                              Request status
                            </span>
                            <select
                              value={editStatus}
                              onChange={(event) =>
                                setEditStatus(
                                  event.target.value as ConsultationStatus
                                )
                              }
                              className="mt-2 w-full rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm text-ink-primary focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
                            >
                              {STATUS_FILTERS.filter(
                                (status): status is ConsultationStatus =>
                                  status !== "all"
                              ).map((status) => (
                                <option key={status} value={status}>
                                  {STATUS_LABELS[status]}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="block">
                            <span className="text-xs font-bold uppercase tracking-wide text-ink-secondary">
                              Private follow-up notes
                            </span>
                            <textarea
                              rows={3}
                              maxLength={1000}
                              value={editNotes}
                              onChange={(event) =>
                                setEditNotes(event.target.value)
                              }
                              placeholder="Add your analysis or next steps. These notes are not sent to the client."
                              className="mt-2 w-full resize-y rounded-xl border border-border-subtle bg-white px-3 py-2.5 text-sm leading-6 text-ink-primary placeholder:text-ink-secondary/70 focus:border-sand-primary focus:outline-none focus:ring-2 focus:ring-sand-primary/25"
                            />
                          </label>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs text-ink-secondary">
                            Notes are for your admin team and are not emailed to the client.
                          </p>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void saveFollowUp(record)}
                            className="cursor-pointer rounded-full bg-ink-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-ink-secondary disabled:cursor-wait disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
                          >
                            {isSaving ? "Saving…" : "Save follow-up"}
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {!isLoading && !listError && (page > 1 || hasNextPage) && (
            <nav
              aria-label="Client request pages"
              className="mt-6 flex items-center justify-between gap-3"
            >
              <button
                type="button"
                disabled={page === 1 || isLoading}
                onClick={() => void fetchConsultations(page - 1)}
                className="cursor-pointer rounded-full border border-border-subtle bg-surface-white px-4 py-2 text-sm font-semibold text-ink-primary hover:border-sand-primary disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
              >
                Previous
              </button>
              <span className="text-sm font-medium text-ink-secondary">
                Page {page}
              </span>
              <button
                type="button"
                disabled={!hasNextPage || isLoading}
                onClick={() => void fetchConsultations(page + 1)}
                className="cursor-pointer rounded-full border border-border-subtle bg-surface-white px-4 py-2 text-sm font-semibold text-ink-primary hover:border-sand-primary disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-deep"
              >
                Next
              </button>
            </nav>
          )}
        </section>
      </main>
    </div>
  );
}
