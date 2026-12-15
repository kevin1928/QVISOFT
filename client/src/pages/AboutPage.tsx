import Layout from "../components/Layout";
import PageHeader from "../components/PageHeader";
import AboutPurposeSection from "../components/AboutPurposeSection";
import WhyChooseUs from "../components/WhyChooseUs";
import GrowthRoadmapSection from "../components/GrowthRoadmapSection";
import CtaBanner from "../components/CtaBanner";

export default function AboutPage() {
  return (
    <Layout
      title="About Us | QviSoft Technical Services"
      description="Learn about QviSoft Technical Services—our purpose, vision, mission, client commitments, and strategic growth roadmap."
    >
      <PageHeader
        eyebrow="About QviSoft"
        currentLabel="About Us"
        title="Dependable Technology & Honest Execution"
        subtitle="QviSoft Technical Services bridges the gap for organisations that need secure, modern software and IT operations without building a large in-house department."
      />
      <AboutPurposeSection />
      <WhyChooseUs showCommitments variant="sand-tint" />
      <GrowthRoadmapSection />
      <CtaBanner />
    </Layout>
  );
}
