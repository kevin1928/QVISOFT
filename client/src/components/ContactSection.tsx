import { CONTACT_DETAILS } from "../data/siteContent";
import ConsultationForm from "./ConsultationForm";
import Reveal from "./Reveal";

export default function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-surface-alabaster py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            {/* Direct Contact Info */}
            <div className="lg:col-span-5">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-sand-deep">
                Start A Conversation
              </p>
              <h2
                id="contact-heading"
                className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink-primary sm:text-4xl"
              >
                Ready to Modernize Your Infrastructure?
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-secondary">
                Book a zero-obligation consultation with a QviSoft solutions architect. Whether you need 24/7 managed IT, cloud optimization, security hardening, or custom engineering, we’ll map out clear next steps.
              </p>

              <dl className="mt-8 space-y-4 border-t border-border-subtle pt-6 text-sm">
                <div>
                  <dt className="font-semibold text-ink-primary">Phone</dt>
                  <dd className="mt-1 text-ink-secondary">
                    <a
                      href={CONTACT_DETAILS.phoneHref}
                      className="hover:text-sand-deep hover:underline"
                    >
                      {CONTACT_DETAILS.phone}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink-primary">Email</dt>
                  <dd className="mt-1 text-ink-secondary">
                    <a
                      href={CONTACT_DETAILS.emailHref}
                      className="hover:text-sand-deep hover:underline"
                    >
                      {CONTACT_DETAILS.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink-primary">Coverage &amp; Hours</dt>
                  <dd className="mt-1 text-ink-secondary">{CONTACT_DETAILS.location}</dd>
                  <dd className="mt-0.5 text-ink-secondary">{CONTACT_DETAILS.hours}</dd>
                </div>
              </dl>
            </div>

            {/* Inline Lead Capture Card */}
            <div className="rounded-2xl border border-border-subtle bg-surface-white p-6 shadow-[0_8px_28px_rgba(26,26,26,0.06)] sm:p-8 lg:col-span-7">
              <h3 className="font-sans text-xl font-bold text-ink-primary">
                Request a Free Consultation
              </h3>
              <p className="mt-1 mb-5 text-sm text-ink-secondary">
                Tell us about your environment and goals—we reply within one business day.
              </p>
              <ConsultationForm
                formId="inline-consultation-form"
                submitLabel="Get A Free Consultation"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
