import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";

export default function TermsPage() {
  return (
    <Layout
      title="Terms of Service | QviSoft Technical Services"
      description="Preliminary terms covering QviSoft services, project agreements, payments, cancellations, deliverables, and support."
    >
      <PageHeader
        eyebrow="Legal"
        currentLabel="Terms of Service"
        title="Terms of Service"
        subtitle="A preliminary summary of how QviSoft engagements are arranged and delivered."
      />

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <aside
          aria-label="Draft notice"
          className="rounded-2xl border border-sand-primary/40 bg-surface-sand-tint p-5"
        >
          <h2 className="font-sans text-lg font-bold text-ink-primary">
            Preliminary draft for review
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            This page is an initial draft and has not been reviewed by a
            qualified lawyer. QviSoft should approve and obtain legal review
            before treating it as final or relying on it for an engagement.
          </p>
        </aside>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-bold text-ink-primary">
            1. Website and service agreements
          </h2>
          <p className="leading-relaxed text-ink-secondary">
            This website describes QviSoft Technical Services and its IT,
            software, design, security, and digitization services. A specific
            project begins only after QviSoft and the client accept a written
            proposal or service agreement. That agreement sets the project
            scope, deliverables, schedule, fees, and other engagement-specific
            terms.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-bold text-ink-primary">
            2. Payments
          </h2>
          <p className="leading-relaxed text-ink-secondary">
            The accepted proposal or service agreement specifies the fees,
            applicable taxes, invoice schedule, payment due dates, and any
            deposit or milestone payments. Please refer to that written
            agreement for the payment terms for your project.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-bold text-ink-primary">
            3. Changes, cancellations, and refunds
          </h2>
          <p className="leading-relaxed text-ink-secondary">
            Changes to agreed project scope, schedule, or fees should be
            confirmed in writing. The accepted project agreement must specify
            cancellation steps, any applicable charges, treatment of work
            already completed or third-party costs, and whether deposits or
            other payments are refundable. Contact QviSoft promptly to discuss
            a requested cancellation.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-bold text-ink-primary">
            4. Deliverables and third-party materials
          </h2>
          <p className="leading-relaxed text-ink-secondary">
            Upon delivery, clients receive ownership of custom source code,
            UI/UX files, brand creatives, digitized records, and related
            deliverables created specifically for them. Open-source software,
            third-party tools, and other licensed materials are not transferred
            beyond the rights allowed by their respective licenses.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-bold text-ink-primary">
            5. Support and warranties
          </h2>
          <p className="leading-relaxed text-ink-secondary">
            Any support period, service level, response time, or warranty
            commitment applies only when expressly stated in the accepted
            written project agreement. This page does not create additional
            warranty or support commitments.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-bold text-ink-primary">
            6. Liability and disputes
          </h2>
          <p className="leading-relaxed text-ink-secondary">
            This preliminary draft does not establish liability limits,
            governing law, or a dispute-resolution process. Those terms need to
            be reviewed and agreed in writing before these Terms are finalized.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="font-serif text-2xl font-bold text-ink-primary">
            7. Contact
          </h2>
          <p className="leading-relaxed text-ink-secondary">
            For questions about these preliminary Terms, email{" "}
            <a
              href="mailto:info@qvisoftt.in"
              className="font-semibold text-ink-primary underline underline-offset-2"
            >
              info@qvisoftt.in
            </a>
            .
          </p>
        </section>
      </div>
    </Layout>
  );
}
