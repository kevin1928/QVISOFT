import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";
import WorkProcessSection from "../components/WorkProcessSection";
import EngagementModelsSection from "../components/EngagementModelsSection";
import CtaBanner from "../components/CtaBanner";

export default function ProcessPage() {
  return (
    <Layout
      title="Work Process & Engagement Models | QviSoft Technical Services"
      description="See QviSoft's structured 7-stage delivery lifecycle and flexible engagement models including fixed-price contracts, monthly retainers, and GeM tenders."
    >
      <PageHeader
        eyebrow="How We Deliver"
        currentLabel="Process"
        title="Clear Process & Flexible Engagement Models"
        subtitle="Every QviSoft project follows a disciplined seven-stage engineering lifecycle paired with transparent commercial terms built for private businesses and public procurement."
      />
      <WorkProcessSection />
      <EngagementModelsSection />
      <CtaBanner
        title="Want a Fixed-Scope Proposal or Retainer Quote?"
        description="Share your project requirements or tender timeline and receive a clear delivery schedule with zero hidden fees."
      />
    </Layout>
  );
}
