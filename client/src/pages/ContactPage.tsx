import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";
import ContactSection from "../components/ContactSection";
import FaqAccordion from "../components/FaqAccordion";

export default function ContactPage() {
  return (
    <Layout
      title="Contact & FAQ | QviSoft Technical Services"
      description="Contact QviSoft Technical Services for a free IT consultation, custom software quote, cybersecurity audit, or GeM tender inquiry."
    >
      <PageHeader
        eyebrow="Get In Touch"
        currentLabel="Contact"
        title="Start a Conversation With Our Engineering Team"
        subtitle="Have a website, mobile app, cybersecurity, digitization, or managed IT requirement? Reach out directly or schedule a free technical consultation."
      />
      <ContactSection />
      <FaqAccordion />
    </Layout>
  );
}
