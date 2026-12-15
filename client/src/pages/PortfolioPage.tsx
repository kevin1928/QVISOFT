import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";
import PortfolioSection from "../components/PortfolioSection";
import WhyChooseUs from "../components/WhyChooseUs";
import CtaBanner from "../components/CtaBanner";

export default function PortfolioPage() {
  return (
    <Layout
      title="Portfolio & Case Studies | QviSoft Technical Services"
      description="Review QviSoft Technical Services case studies across cloud migration, cybersecurity audits, record digitization, and custom software delivery."
    >
      <PageHeader
        eyebrow="Our Work"
        currentLabel="Portfolio"
        title="Case Studies & Measurable Client Impact"
        subtitle="See how QviSoft helps businesses and institutions eliminate manual bottlenecks, tighten security, and launch dependable digital systems."
      />
      <PortfolioSection variant="alabaster" />
      <WhyChooseUs showCommitments={false} variant="sand-tint" />
      <CtaBanner />
    </Layout>
  );
}
