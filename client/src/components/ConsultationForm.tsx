import { useEffect, useState, type FormEvent } from "react";
import { FULL_SERVICE_CATALOG } from "../data/siteContent";
import { useAuth } from "../context/AuthContext";
import { ApiClientError, api } from "../lib/api";
import type { ConsultationRecord } from "@shared/types";

interface ConsultationFormProps {
  formId: string;
  submitLabel?: string;
  prefillService?: string | null;
  onSubmitted?: (record: ConsultationRecord) => void;
}

export default function ConsultationForm({
  formId,
  submitLabel = "Request Free Consultation",
  prefillService,
  onSubmitted,
}: ConsultationFormProps) {
  const { user } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [company, setCompany] = useState(user?.company || "");
  const [service, setService] = useState(
    prefillService || "General IT Consultation"
  );
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      setCompany((prev) => prev || user.company || "");
    }
  }, [user]);

  useEffect(() => {
    setService(prefillService || "General IT Consultation");
  }, [prefillService]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    if (name.trim().length < 2) {
      setStatus({
        type: "error",
        text: "Please enter your full name (at least 2 characters).",
      });
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setStatus({
        type: "error",
        text: "Please enter a valid work email address.",
      });
      return;
    }

    if (message.trim().length < 10) {
      setStatus({
        type: "error",
        text: "Please provide at least 10 characters describing your project or goals.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.consultations.create({
        name: name.trim(),
        email: email.trim(),
        company: company.trim(),
        service,
        message: message.trim(),
      });
      setStatus({
        type: "success",
        text:
          res.message ||
          "Thank you! Your consultation request has been received. A solutions architect will respond within 1 business day.",
      });
      setMessage("");
      onSubmitted?.(res.data);
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Unable to submit your request right now. Please try again.";
      setStatus({ type: "error", text: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form
      id={formId}
      toolname="request_consultation"
      tooldescription="Send a consultation request to QviSoft Technical Services. Collect the visitor's name and email, optional company, service interest, and project description. Submit only after the visitor explicitly asks to contact QviSoft and confirms the details."
      onSubmit={(e) => void handleSubmit(e)}
      className="space-y-4"
      noValidate
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${formId}-name`}
            className="block text-sm font-semibold text-ink-primary"
          >
            Full Name <span className="text-sand-deep">*</span>
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Rohan Patel"
            className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
          />
        </div>

        <div>
          <label
            htmlFor={`${formId}-email`}
            className="block text-sm font-semibold text-ink-primary"
          >
            Work Email <span className="text-sand-deep">*</span>
          </label>
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="rohan@patelenterprises.in"
            className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`${formId}-company`}
            className="block text-sm font-semibold text-ink-primary"
          >
            Company Name
          </label>
          <input
            id={`${formId}-company`}
            name="company"
            type="text"
            autoComplete="organization"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Patel Enterprises"
            className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
          />
        </div>

        <div>
          <label
            htmlFor={`${formId}-service`}
            className="block text-sm font-semibold text-ink-primary"
          >
            Service of Interest
          </label>
          <select
            id={`${formId}-service`}
            name="service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
          >
            <option value="General IT Consultation">General IT Consultation</option>
            {FULL_SERVICE_CATALOG.map((item) => (
              <option key={item.id} value={item.title}>
                {item.title}
              </option>
            ))}
            <option value="Government / GeM Tender Inquiry">
              Government / GeM Tender Inquiry
            </option>
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor={`${formId}-message`}
          className="block text-sm font-semibold text-ink-primary"
        >
          How can we help? <span className="text-sand-deep">*</span>
        </label>
        <textarea
          id={`${formId}-message`}
          name="message"
          rows={3}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Briefly describe your infrastructure, cloud goals, security audit, or software timeline..."
          className="mt-1.5 w-full rounded-lg border border-border-subtle bg-white px-3.5 py-2.5 text-sm text-ink-primary placeholder:text-ink-secondary/60 focus:border-sand-primary focus:outline-2 focus:outline-sand-primary/30"
        />
      </div>

      {status && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-lg border px-4 py-3 text-sm font-medium ${
            status.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {status.text}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-sand-primary px-6 py-3 font-sans text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sand-hover disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink-primary"
      >
        {isSubmitting ? "Sending..." : submitLabel}
      </button>
    </form>
  );
}
