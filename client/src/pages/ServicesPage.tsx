import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";
import ServiceCatalogSection from "../components/ServiceCatalogSection";
import ProblemsSolvedSection from "../components/ProblemsSolvedSection";
import TargetAudienceSection from "../components/TargetAudienceSection";
import CtaBanner from "../components/CtaBanner";

export default function ServicesPage() {
  return (
    <Layout
      title="Services & Solutions | QviSoft Technical Services"
      description="Explore QviSoft's 12 IT, software, UI/UX, cybersecurity, SEO, digitization, and network management services for startups, enterprises, and government tenders."
    >
      <PageHeader
        eyebrow="Services & Industries"
        currentLabel="Services"
        title="Technology Services Built Around Real Business Needs"
        subtitle="From responsive websites, mobile applications, and cybersecurity audits to record digitization and campus networks—explore every service we deliver."
      />
      <ServiceCatalogSection />
      <ProblemsSolvedSection />
      <TargetAudienceSection />
      <CtaBanner
        title="Need a Tailored Scope for Your Team?"
        description="Select any service in our consultation form and our engineering team will prepare a milestone plan and transparent quote."
      />
    </Layout>
  );
}
