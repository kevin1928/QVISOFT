import Layout from "../components/Layout";
import Hero from "../components/Hero";
import ServicesSection from "../components/ServicesSection";
import WhyChooseUs from "../components/WhyChooseUs";
import PortfolioSection from "../components/PortfolioSection";
import ContactSection from "../components/ContactSection";

export default function HomePage() {
  return (
    <Layout>
      <Hero />
      <ServicesSection showExploreLink />
      <WhyChooseUs showCommitments={false} showAboutLink variant="alabaster" />
      <PortfolioSection variant="sand-tint" showPortfolioLink />
      <ContactSection />
    </Layout>
  );
}
