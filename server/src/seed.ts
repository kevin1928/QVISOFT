import mongoose from "mongoose";
import { connectDatabase } from "./config/db";
import { User } from "./models/User";
import { ServiceCatalog } from "./models/ServiceCatalog";
import { CaseStudyModel } from "./models/CaseStudy";
import { FaqModel } from "./models/Faq";
import { ConsultationModel } from "./models/Consultation";
import type {
  CaseStudy,
  CatalogServiceItem,
  FaqItem,
} from "../../shared/types";

const SEED_SERVICES: CatalogServiceItem[] = [
  {
    number: "01",
    id: "website-development",
    title: "Website Development",
    subtitle: "Business sites and portals",
    description:
      "Fast, responsive corporate websites, institutional portals, and lead-capture platforms tailored to your brand.",
    category: "Engineering & QA",
    icon: "globe",
    order: 1,
  },
  {
    number: "02",
    id: "mobile-apps",
    title: "Mobile Application Development",
    subtitle: "Android and iOS apps",
    description:
      "Reliable native and cross-platform Android and iOS applications built for intuitive everyday field and customer use.",
    category: "Engineering & QA",
    icon: "smartphone",
    order: 2,
  },
  {
    number: "03",
    id: "ui-ux-design",
    title: "UI/UX Design",
    subtitle: "Clear, usable interfaces",
    description:
      "Wireframes, interactive prototypes, and accessible interface systems designed around real user workflows.",
    category: "Design & Digital Growth",
    icon: "layout",
    order: 3,
  },
  {
    number: "04",
    id: "graphic-design",
    title: "Graphic Design",
    subtitle: "Branding and creatives",
    description:
      "Cohesive visual identities, logos, pitch collateral, and digital campaign creatives that elevate brand trust.",
    category: "Design & Digital Growth",
    icon: "palette",
    order: 4,
  },
  {
    number: "05",
    id: "digital-marketing",
    title: "Digital Marketing",
    subtitle: "Campaigns and social media",
    description:
      "Targeted performance campaigns and consistent social media execution that turn online visibility into qualified leads.",
    category: "Design & Digital Growth",
    icon: "megaphone",
    order: 5,
  },
  {
    number: "06",
    id: "seo",
    title: "Search Engine Optimization (SEO)",
    subtitle: "Better search visibility",
    description:
      "Technical site health, semantic structure, and local/organic keyword optimization so buyers find you first.",
    category: "Design & Digital Growth",
    icon: "search",
    order: 6,
  },
  {
    number: "07",
    id: "cybersecurity-audits",
    title: "Cybersecurity",
    subtitle: "Audits and protection",
    description:
      "Vulnerability assessments, access hardening, and continuous threat protection for applications and office networks.",
    category: "Security & IT Operations",
    icon: "shield",
    order: 7,
  },
  {
    number: "08",
    id: "software-testing",
    title: "Software Testing",
    subtitle: "QA and bug detection",
    description:
      "Structured functional, regression, and usability testing prior to every release so production stays rock-solid.",
    category: "Engineering & QA",
    icon: "bug",
    order: 8,
  },
  {
    number: "09",
    id: "it-support",
    title: "IT Support & Maintenance",
    subtitle: "Ongoing technical help",
    description:
      "Responsive helpdesk resolution, system patching, backups, and ongoing maintenance after launch.",
    category: "Security & IT Operations",
    icon: "headset",
    order: 9,
  },
  {
    number: "10",
    id: "data-digitization",
    title: "Data Entry & Digitization",
    subtitle: "Records to digital form",
    description:
      "Accurate conversion of paper archives, registers, and institutional documents into searchable digital databases.",
    category: "Security & IT Operations",
    icon: "database",
    order: 10,
  },
  {
    number: "11",
    id: "network-management",
    title: "Network Management",
    subtitle: "Setup and monitoring",
    description:
      "Structured LAN/Wi-Fi architecture, firewall configuration, and continuous uptime monitoring across offices and campuses.",
    category: "Security & IT Operations",
    icon: "network",
    order: 11,
  },
  {
    number: "12",
    id: "video-editing",
    title: "Video Editing",
    subtitle: "Promo and explainer videos",
    description:
      "Crisp promotional reels, product walkthroughs, and explainer videos tailored for launches and social channels.",
    category: "Design & Digital Growth",
    icon: "video",
    order: 12,
  },
];

const SEED_CASE_STUDIES: CaseStudy[] = [
  {
    id: "fintech-cloud",
    category: "Website & Cloud Solutions",
    client: "Regional FinTech Platform",
    title: "Zero-Downtime Multi-Region Portal & Cloud Migration",
    challenge:
      "Legacy on-premise servers caused peak-hour latency spikes and delayed compliance deployments.",
    solution:
      "Architected containerized workloads with automated cutovers, modernized the customer web portal, and tuned compute tiers.",
    outcome: "42% lower monthly infrastructure spend & 99.99% availability",
    image: "/images/case-cloud.jpg",
    order: 1,
  },
  {
    id: "healthcare-security",
    category: "Cybersecurity & Network",
    client: "Multi-Clinic Healthcare Group",
    title: "Zero-Trust Network Audit & Endpoint Hardening",
    challenge:
      "Fragmented VPN access and unstandardized endpoints posed audit and downtime risks across 14 regional clinics.",
    solution:
      "Executed full security audits, rolled out MFA with managed network monitoring, and standardized endpoint protection.",
    outcome: "100% audit readiness & 80% faster incident triage",
    image: "/images/case-security.jpg",
    order: 2,
  },
  {
    id: "logistics-portal",
    category: "Custom Software & Digitization",
    client: "National Distribution Partner",
    title: "Record Digitization & Real-Time Warehouse Portal",
    challenge:
      "Manual, paper-based registers and spreadsheet reconciliation caused dispatch delays and billing errors.",
    solution:
      "Digitized legacy records and built a responsive web & mobile operations portal with automated QA testing.",
    outcome: "3.2x faster order dispatch & zero manual entry errors",
    image: "/images/case-logistics.jpg",
    order: 3,
  },
];

const SEED_FAQS: FaqItem[] = [
  {
    question: "How quickly can QviSoft start a new project or IT onboarding?",
    answer:
      "For websites, mobile apps, and custom software, discovery and planning begin within 48 hours of kickoff. Managed IT and network onboardings typically complete within 10–14 business days with zero disruption to your staff.",
    order: 1,
  },
  {
    question: "Do you handle government and educational institution projects (including GeM)?",
    answer:
      "Yes. We work with startups, SMBs, enterprises, educational institutions, and government departments—supporting formal fixed-price contracts, tender-based IT bids (such as GeM), campus digitization, and network setups.",
    order: 2,
  },
  {
    question: "What happens during the free initial consultation?",
    answer:
      "You speak directly with a technical specialist who reviews your requirements, current systems, or security concerns and outlines a clear scope, milestone plan, and transparent pricing estimate.",
    order: 3,
  },
  {
    question: "What engagement and pricing models do you offer?",
    answer:
      "We offer Project-Based builds, Fixed-Price Contracts, Monthly Maintenance plans, Independent Consulting, Long-Term Retainers, and Tender Contracts—so you can choose the model that fits your budget and governance rules.",
    order: 4,
  },
  {
    question: "Who owns the source code, designs, and digital assets?",
    answer:
      "You retain 100% ownership of all custom source code, UI/UX files, brand creatives, digitized records, and domain/cloud accounts upon delivery.",
    order: 5,
  },
];

async function runSeed(): Promise<void> {
  try {
    await connectDatabase();
    console.log("[Seed] Connected to MongoDB.");

    for (const service of SEED_SERVICES) {
      await ServiceCatalog.findOneAndUpdate(
        { id: service.id },
        { $set: service },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_SERVICES.length} catalog services.`);

    for (const study of SEED_CASE_STUDIES) {
      await CaseStudyModel.findOneAndUpdate(
        { id: study.id },
        { $set: study },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_CASE_STUDIES.length} case studies.`);

    for (const faq of SEED_FAQS) {
      await FaqModel.findOneAndUpdate(
        { question: faq.question },
        { $set: faq },
        { upsert: true, returnDocument: "after" }
      );
    }
    console.log(`[Seed] Upserted ${SEED_FAQS.length} FAQs.`);

    let standardUser = await User.findOne({ email: "user@qvisoft.com" });
    if (!standardUser) {
      standardUser = await User.create({
        name: "Aarav Mehta",
        email: "user@qvisoft.com",
        password: "User@12345",
        company: "Northbridge Logistics",
        role: "user",
      });
      console.log("[Seed] Created demo user: user@qvisoft.com / User@12345");
    } else {
      console.log("[Seed] Demo user already exists: user@qvisoft.com");
    }

    let adminUser = await User.findOne({ email: "admin@qvisoft.com" });
    if (!adminUser) {
      adminUser = await User.create({
        name: "QviSoft Admin",
        email: "admin@qvisoft.com",
        password: "Admin@12345",
        company: "QviSoft Technical Services",
        role: "admin",
      });
      console.log("[Seed] Created admin user: admin@qvisoft.com / Admin@12345");
    } else {
      console.log("[Seed] Admin user already exists: admin@qvisoft.com");
    }

    const existingConsultations = await ConsultationModel.countDocuments();
    if (existingConsultations === 0) {
      await ConsultationModel.insertMany([
        {
          name: standardUser.name,
          email: standardUser.email,
          company: standardUser.company || "Northbridge Logistics",
          service: "Website Development",
          message:
            "We need a modern B2B shipment tracking portal with role-based customer logins and SEO-ready landing pages.",
          status: "in-review",
          notes: "Initial architecture scoping scheduled with web engineering lead.",
          userId: standardUser._id,
        },
        {
          name: standardUser.name,
          email: standardUser.email,
          company: standardUser.company || "Northbridge Logistics",
          service: "Cybersecurity",
          message:
            "Looking for a quarterly endpoint hardening and firewall audit across 3 regional dispatch offices.",
          status: "scheduled",
          notes: "Discovery call confirmed for Thursday 11:00 AM.",
          userId: standardUser._id,
        },
        {
          name: "Priya Nair",
          email: "priya.nair@civiccampus.edu",
          company: "Civic Institute of Technology",
          service: "Data Entry & Digitization",
          message:
            "Requesting a proposal for digitizing 15 years of student examination registers and campus Wi-Fi upgrades.",
          status: "new",
          notes: "",
          userId: null,
        },
      ]);
      console.log("[Seed] Inserted 3 sample consultation requests.");
    } else {
      console.log(
        `[Seed] Skipping consultation sample insert (${existingConsultations} records already exist).`
      );
    }

    console.log("[Seed] Database seeding complete.");
  } catch (error) {
    console.error("[Seed Error]", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

void runSeed();
