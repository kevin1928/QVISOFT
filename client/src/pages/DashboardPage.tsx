import { useCallback, useEffect, useState, type FormEvent } from "react";
import type {
  CaseStudy,
  CaseStudyPayload,
  ConsultationRecord,
  ConsultationStatus,
  HealthResponse,
} from "../../../shared/types";
import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";
import ConsultationForm from "../components/ConsultationForm";
import { FULL_SERVICE_CATALOG } from "../data/siteContent";
import { useAuth } from "../context/AuthContext";
import { ApiClientError, api } from "../lib/api";

const STATUS_BADGES: Record<ConsultationStatus, string> = {
  new: "bg-sky-50 text-sky-900 border-sky-200",
  "in-review": "bg-amber-50 text-amber-900 border-amber-200",
  scheduled: "bg-emerald-50 text-emerald-900 border-emerald-200",
  archived: "bg-stone-100 text-stone-700 border-stone-200",
};

const STATUS_FILTERS: Array<"all" | ConsultationStatus> = [
  "all",
  "new",
  "in-review",
  "scheduled",
  "archived",
];

const EMPTY_CASE_STUDY: CaseStudyPayload = {
  category: "",
  client: "",
  title: "",
  challenge: "",
  solution: "",
  outcome: "",
  image: "",
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | ConsultationStatus>("all");
  const [isLoadingList, setIsLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Edit consultation state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editService, setEditService] = useState("");
  const [editCompany, setEditCompany] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [editStatus, setEditStatus] = useState<ConsultationStatus>("new");
  const [editNotes, setEditNotes] = useState("");
  const [actionMsg, setActionMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  // Admin case studies CRUD state
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [loadingStudies, setLoadingStudies] = useState(false);
  const [showStudyForm, setShowStudyForm] = useState(false);
  const [editingStudyId, setEditingStudyId] = useState<string | null>(null);
  const [studyForm, setStudyForm] = useState<CaseStudyPayload>(EMPTY_CASE_STUDY);
  const [savingStudy, setSavingStudy] = useState(false);

  const fetchConsultations = useCallback(async () => {
    setIsLoadingList(true);
    setListError(null);
    try {
      const res = await api.consultations.list(statusFilter);
      setConsultations(res.data);
    } catch (err) {
      setListError(
        err instanceof ApiClientError
          ? err.message
          : "Failed to load consultation requests."
      );
    } finally {
      setIsLoadingList(false);
    }
  }, [statusFilter]);

  const fetchCaseStudies = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingStudies(true);
    try {
      const res = await api.content.getCaseStudies();
      setCaseStudies(res.data);
    } catch {
      // ignore silently here; main section handles errors
    } finally {
      setLoadingStudies(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void fetchConsultations();
  }, [fetchConsultations]);

  useEffect(() => {
    void fetchCaseStudies();
  }, [fetchCaseStudies]);

  useEffect(() => {
    api.health()
      .then((res) => setHealth(res.data))
      .catch(() => setHealth(null));
  }, []);

  const startEditing = (record: ConsultationRecord) => {
    setEditingId(record._id);
    setEditService(record.service);
    setEditCompany(record.company);
    setEditMessage(record.message);
    setEditStatus(record.status);
    setEditNotes(record.notes || "");
    setActionMsg(null);
  };

  const handleSaveEdit = async (id: string) => {
    setSavingId(id);
    setActionMsg(null);
    try {
      const res = await api.consultations.update(id, {
        service: editService,
        company: editCompany,
        message: editMessage,
        ...(isAdmin ? { status: editStatus, notes: editNotes } : {}),
      });
      setConsultations((prev) => {
        const updated = prev.map((item) => (item._id === id ? res.data : item));
        if (statusFilter !== "all") {
          return updated.filter((item) => item.status === statusFilter);
        }
        return updated;
      });
      setEditingId(null);
      setActionMsg({ type: "success", text: "Consultation request updated." });
    } catch (err) {
      setActionMsg({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Failed to update consultation.",
      });
    } finally {
      setSavingId(null);
    }
  };

  const handleDeleteConsultation = async (id: string) => {
    setSavingId(id);
    setActionMsg(null);
    try {
      await api.consultations.remove(id);
      setConsultations((prev) => prev.filter((item) => item._id !== id));
      setActionMsg({ type: "success", text: "Consultation request deleted." });
    } catch (err) {
      setActionMsg({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Failed to delete consultation.",
      });
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveCaseStudy = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingStudy(true);
    setActionMsg(null);
    try {
      if (editingStudyId) {
        const res = await api.content.updateCaseStudy(editingStudyId, studyForm);
        setCaseStudies((prev) =>
          prev.map((s) => (s._id === editingStudyId ? res.data : s))
        );
        setActionMsg({ type: "success", text: "Case study updated." });
      } else {
        const res = await api.content.createCaseStudy(studyForm);
        setCaseStudies((prev) => [...prev, res.data]);
        setActionMsg({ type: "success", text: "New case study published." });
      }
      setStudyForm(EMPTY_CASE_STUDY);
      setEditingStudyId(null);
      setShowStudyForm(false);
    } catch (err) {
      setActionMsg({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Failed to save case study.",
      });
    } finally {
      setSavingStudy(false);
    }
  };

  const handleDeleteCaseStudy = async (id: string) => {
    setActionMsg(null);
    try {
      await api.content.deleteCaseStudy(id);
      setCaseStudies((prev) => prev.filter((s) => s._id !== id));
      setActionMsg({ type: "success", text: "Case study removed." });
    } catch (err) {
      setActionMsg({
        type: "error",
        text:
          err instanceof ApiClientError
            ? err.message
            : "Failed to delete case study.",
      });
    }
  };

  return (
    <Layout
      title="Client Portal & Dashboard | QviSoft Technical Services"
      description="Manage your QviSoft consultation requests, track engineering reviews, and oversee project inquiries."
    >
      <PageHeader
        eyebrow={isAdmin ? "Admin Workspace" : "Portal Workspace"}
        currentLabel="Admin Portal"
        title={`Welcome, ${user?.name || "Partner"}`}
        subtitle={
          isAdmin
            ? "Review incoming client consultations, update engagement statuses, and publish portfolio case studies."
            : "Submit new technical consultation requests, update project details, and track architecture review status."
        }
      />

      <section className="bg-surface-alabaster py-12 sm:py-16">
        <div className="mx-auto max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
          {/* Account & System Overview */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-xl border border-border-subtle bg-surface-white p-5 shadow-[0_4px_18px_rgba(26,26,26,0.04)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-deep">
                Signed-In Account
              </p>
              <p className="mt-1.5 font-sans text-lg font-bold text-ink-primary">
                {user?.name}
              </p>
              <p className="text-sm text-ink-secondary">{user?.email}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex rounded-full bg-sand-light/35 px-3 py-0.5 text-xs font-semibold uppercase text-sand-deep">
                  Role: {user?.role}
                </span>
                {user?.company && (
                  <span className="inline-flex rounded-full bg-surface-sand-tint px-3 py-0.5 text-xs font-medium text-ink-secondary">
                    {user.company}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="ml-auto cursor-pointer rounded-full border border-border-subtle bg-white px-3 py-0.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-ink-primary hover:text-ink-primary"
                >
                  Sign Out
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface-white p-5 shadow-[0_4px_18px_rgba(26,26,26,0.04)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-deep">
                Active Requests
              </p>
              <p className="mt-1.5 font-serif text-3xl font-bold text-ink-primary">
                {consultations.length}
              </p>
              <p className="mt-1 text-sm text-ink-secondary">
                {isAdmin
                  ? "Total inquiries across all clients"
                  : "Consultations linked to your account"}
              </p>
            </div>

            <div className="rounded-xl border border-border-subtle bg-surface-white p-5 shadow-[0_4px_18px_rgba(26,26,26,0.04)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-sand-deep">
                API &amp; MongoDB Status
              </p>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    health?.status === "ok" ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <p className="font-sans text-base font-bold text-ink-primary">
                  {health?.status === "ok"
                    ? "Connected & Healthy"
                    : "Checking connection..."}
                </p>
              </div>
              <p className="mt-1 text-xs text-ink-secondary">
                Database: {health?.database.state || "connecting"}
              </p>
            </div>
          </div>

          {actionMsg && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                actionMsg.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                  : "border-red-200 bg-red-50 text-red-900"
              }`}
            >
              {actionMsg.text}
            </div>
          )}

          {/* Consultations CRUD Section */}
          <div className="rounded-2xl border border-border-subtle bg-surface-white p-6 shadow-[0_6px_22px_rgba(26,26,26,0.05)] sm:p-8">
            <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-serif text-2xl font-bold text-ink-primary">
                  Consultation Requests
                </h2>
                <p className="mt-1 text-sm text-ink-secondary">
                  Create, edit, filter, or withdraw technical consultation requests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateForm((prev) => !prev)}
                className="inline-flex cursor-pointer items-center justify-center rounded-full bg-sand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sand-hover"
              >
                {showCreateForm ? "Hide Form" : "+ New Consultation Request"}
              </button>
            </div>

            {showCreateForm && (
              <div className="mt-6 rounded-xl border border-border-subtle bg-surface-alabaster p-5 sm:p-6">
                <h3 className="mb-4 font-sans text-lg font-bold text-ink-primary">
                  Submit New Consultation
                </h3>
                <ConsultationForm
                  formId="dashboard-consultation-form"
                  submitLabel="Save Consultation Request"
                  onSubmitted={(created) => {
                    setConsultations((prev) => [created, ...prev]);
                    setShowCreateForm(false);
                    setActionMsg({
                      type: "success",
                      text: "New consultation request created and saved to MongoDB.",
                    });
                  }}
                />
              </div>
            )}

            {/* Status Filter Tabs */}
            <div className="mt-6 flex flex-wrap gap-2">
              {STATUS_FILTERS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
                    statusFilter === status
                      ? "bg-ink-primary text-white"
                      : "border border-border-subtle bg-surface-alabaster text-ink-primary hover:border-sand-primary"
                  }`}
                >
                  {status.replace("-", " ")}
                </button>
              ))}
            </div>

            {listError && (
              <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                <span>{listError}</span>
                <button
                  type="button"
                  onClick={() => void fetchConsultations()}
                  className="cursor-pointer rounded-full bg-white px-3 py-1 text-xs font-semibold text-red-900 shadow-xs"
                >
                  Retry
                </button>
              </div>
            )}

            {isLoadingList ? (
              <div className="mt-6 space-y-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-28 animate-pulse rounded-xl border border-border-subtle bg-surface-alabaster"
                  />
                ))}
              </div>
            ) : consultations.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-border-subtle bg-surface-alabaster p-10 text-center">
                <p className="font-sans text-base font-semibold text-ink-primary">
                  No consultation requests found
                </p>
                <p className="mt-1 text-sm text-ink-secondary">
                  Click &ldquo;+ New Consultation Request&rdquo; above to start a project inquiry.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {consultations.map((item) => {
                  const isEditing = editingId === item._id;
                  const isBusy = savingId === item._id;

                  return (
                    <article
                      key={item._id}
                      className="rounded-xl border border-border-subtle bg-surface-alabaster/70 p-5 transition-colors"
                    >
                      {isEditing ? (
                        <div className="space-y-4">
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                              <label className="block text-xs font-semibold uppercase text-ink-secondary">
                                Service
                              </label>
                              <select
                                value={editService}
                                onChange={(e) => setEditService(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm text-ink-primary"
                              >
                                <option value="General IT Consultation">
                                  General IT Consultation
                                </option>
                                {FULL_SERVICE_CATALOG.map((s) => (
                                  <option key={s.id} value={s.title}>
                                    {s.title}
                                  </option>
                                ))}
                                <option value="Government / GeM Tender Inquiry">
                                  Government / GeM Tender Inquiry
                                </option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-semibold uppercase text-ink-secondary">
                                Company
                              </label>
                              <input
                                type="text"
                                value={editCompany}
                                onChange={(e) => setEditCompany(e.target.value)}
                                className="mt-1 w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm text-ink-primary"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold uppercase text-ink-secondary">
                              Project Details
                            </label>
                            <textarea
                              rows={3}
                              value={editMessage}
                              onChange={(e) => setEditMessage(e.target.value)}
                              className="mt-1 w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm text-ink-primary"
                            />
                          </div>

                          {isAdmin && (
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                              <div>
                                <label className="block text-xs font-semibold uppercase text-ink-secondary">
                                  Status (Admin)
                                </label>
                                <select
                                  value={editStatus}
                                  onChange={(e) =>
                                    setEditStatus(e.target.value as ConsultationStatus)
                                  }
                                  className="mt-1 w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm text-ink-primary"
                                >
                                  <option value="new">New</option>
                                  <option value="in-review">In Review</option>
                                  <option value="scheduled">Scheduled</option>
                                  <option value="archived">Archived</option>
                                </select>
                              </div>
                              <div>
                                <label className="block text-xs font-semibold uppercase text-ink-secondary">
                                  Architect Notes (Admin)
                                </label>
                                <input
                                  type="text"
                                  value={editNotes}
                                  onChange={(e) => setEditNotes(e.target.value)}
                                  placeholder="Internal review notes..."
                                  className="mt-1 w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm text-ink-primary"
                                />
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleSaveEdit(item._id)}
                              className="cursor-pointer rounded-full bg-sand-primary px-4 py-1.5 text-xs font-semibold text-white hover:bg-sand-hover disabled:opacity-60"
                            >
                              {isBusy ? "Saving..." : "Save Changes"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="cursor-pointer rounded-full border border-border-subtle bg-white px-4 py-1.5 text-xs font-semibold text-ink-primary hover:bg-surface-sand-tint"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                          <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                  STATUS_BADGES[item.status]
                                }`}
                              >
                                {item.status.replace("-", " ")}
                              </span>
                              <span className="font-sans text-sm font-bold text-ink-primary">
                                {item.service}
                              </span>
                              {item.company && (
                                <span className="text-xs font-medium text-ink-secondary">
                                  &bull; {item.company}
                                </span>
                              )}
                            </div>

                            <p className="text-sm leading-relaxed text-ink-primary">
                              {item.message}
                            </p>

                            {item.notes && (
                              <p className="rounded-lg bg-surface-sand-tint px-3 py-1.5 text-xs font-medium text-sand-deep">
                                Architect Note: {item.notes}
                              </p>
                            )}

                            <p className="text-xs text-ink-secondary">
                              Submitted by <span className="font-semibold">{item.name}</span> ({item.email}) on{" "}
                              {new Date(item.createdAt).toLocaleDateString()}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => startEditing(item)}
                              className="cursor-pointer rounded-full border border-border-subtle bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-primary transition-colors hover:border-sand-primary hover:text-sand-deep"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleDeleteConsultation(item._id)}
                              className="cursor-pointer rounded-full border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Admin Portfolio Case Studies CRUD */}
          {isAdmin && (
            <div className="rounded-2xl border border-border-subtle bg-surface-white p-6 shadow-[0_6px_22px_rgba(26,26,26,0.05)] sm:p-8">
              <div className="flex flex-col gap-4 border-b border-border-subtle pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-ink-primary">
                    Portfolio Case Studies (Admin)
                  </h2>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Add, update, or remove case studies displayed on the public Portfolio page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingStudyId(null);
                    setStudyForm(EMPTY_CASE_STUDY);
                    setShowStudyForm((prev) => !prev);
                  }}
                  className="inline-flex cursor-pointer items-center justify-center rounded-full bg-ink-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#2E2924]"
                >
                  {showStudyForm ? "Close Editor" : "+ Add Case Study"}
                </button>
              </div>

              {showStudyForm && (
                <form
                  onSubmit={(e) => void handleSaveCaseStudy(e)}
                  className="mt-6 space-y-4 rounded-xl border border-border-subtle bg-surface-alabaster p-5"
                >
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      placeholder="Category (e.g. Cloud Solutions)"
                      value={studyForm.category}
                      onChange={(e) =>
                        setStudyForm((p) => ({ ...p, category: e.target.value }))
                      }
                      className="rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Client (e.g. Regional Bank)"
                      value={studyForm.client}
                      onChange={(e) =>
                        setStudyForm((p) => ({ ...p, client: e.target.value }))
                      }
                      className="rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Outcome (e.g. 99.99% uptime)"
                      value={studyForm.outcome}
                      onChange={(e) =>
                        setStudyForm((p) => ({ ...p, outcome: e.target.value }))
                      }
                      className="rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Case Study Title"
                      value={studyForm.title}
                      onChange={(e) =>
                        setStudyForm((p) => ({ ...p, title: e.target.value }))
                      }
                      className="w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Image URL (optional, e.g. /images/case-cloud.jpg)"
                      value={studyForm.image || ""}
                      onChange={(e) =>
                        setStudyForm((p) => ({ ...p, image: e.target.value }))
                      }
                      className="w-full rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <textarea
                      rows={2}
                      required
                      placeholder="Challenge"
                      value={studyForm.challenge}
                      onChange={(e) =>
                        setStudyForm((p) => ({ ...p, challenge: e.target.value }))
                      }
                      className="rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm"
                    />
                    <textarea
                      rows={2}
                      required
                      placeholder="Solution"
                      value={studyForm.solution}
                      onChange={(e) =>
                        setStudyForm((p) => ({ ...p, solution: e.target.value }))
                      }
                      className="rounded-lg border border-border-subtle bg-white px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={savingStudy}
                    className="cursor-pointer rounded-full bg-sand-primary px-5 py-2 text-xs font-semibold text-white hover:bg-sand-hover disabled:opacity-60"
                  >
                    {savingStudy
                      ? "Saving..."
                      : editingStudyId
                      ? "Update Case Study"
                      : "Publish Case Study"}
                  </button>
                </form>
              )}

              {loadingStudies ? (
                <p className="mt-6 text-sm text-ink-secondary">
                  Loading case studies...
                </p>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                  {caseStudies.map((study) => (
                    <div
                      key={study._id || study.id}
                      className="flex flex-col justify-between rounded-xl border border-border-subtle bg-surface-alabaster/70 p-4"
                    >
                      <div>
                        <span className="text-xs font-semibold text-sand-deep">
                          {study.category}
                        </span>
                        <h3 className="mt-1 font-sans text-sm font-bold text-ink-primary">
                          {study.title}
                        </h3>
                        <p className="mt-1 text-xs text-ink-secondary">
                          {study.outcome}
                        </p>
                      </div>
                      {study._id && (
                        <div className="mt-4 flex gap-2 border-t border-border-subtle pt-3">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingStudyId(study._id || null);
                              setStudyForm({
                                category: study.category,
                                client: study.client,
                                title: study.title,
                                challenge: study.challenge,
                                solution: study.solution,
                                outcome: study.outcome,
                                image: study.image || "",
                              });
                              setShowStudyForm(true);
                            }}
                            className="cursor-pointer rounded-full border border-border-subtle bg-white px-3 py-1 text-xs font-semibold text-ink-primary"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              study._id && void handleDeleteCaseStudy(study._id)
                            }
                            className="cursor-pointer rounded-full border border-red-200 bg-white px-3 py-1 text-xs font-semibold text-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
