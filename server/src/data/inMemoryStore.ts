import crypto from "crypto";
import bcrypt from "bcryptjs";
import { env } from "../config/env";
import type {
  AuthUser,
  CaseStudy,
  CaseStudyPayload,
  CatalogServiceItem,
  ConsultationRecord,
  ConsultationStatus,
  CreateConsultationPayload,
  FaqItem,
  UpdateConsultationPayload,
  UserRole,
} from "../../../shared/types";
import type { RequestUser } from "../types/express";

export interface InMemoryUser extends RequestUser {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  company: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  toAuthUser(): AuthUser;
}

function makeId(): string {
  return crypto.randomBytes(12).toString("hex");
}

function makeUser(params: {
  id?: string;
  name: string;
  email: string;
  passwordHash: string;
  company: string;
  role: UserRole;
}): InMemoryUser {
  const now = new Date();
  const user: InMemoryUser = {
    _id: params.id || makeId(),
    name: params.name,
    email: params.email.toLowerCase(),
    passwordHash: params.passwordHash,
    company: params.company,
    role: params.role,
    createdAt: now,
    updatedAt: now,
    comparePassword(candidatePassword: string): Promise<boolean> {
      return bcrypt.compare(candidatePassword, user.passwordHash);
    },
    toAuthUser(): AuthUser {
      return {
        id: user._id,
        name: user.name,
        email: user.email,
        company: user.company,
        role: user.role,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      };
    },
  };
  return user;
}

const services: CatalogServiceItem[] = [
  {
    _id: "srv-01",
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
    _id: "srv-02",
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
    _id: "srv-03",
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
    _id: "srv-04",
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
    _id: "srv-05",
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
    _id: "srv-06",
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
    _id: "srv-07",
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
    _id: "srv-08",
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
    _id: "srv-09",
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
    _id: "srv-10",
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
    _id: "srv-11",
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
    _id: "srv-12",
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


const nowIso = new Date().toISOString();

const caseStudies: CaseStudy[] = [
  {
    _id: "cs-01",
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
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    _id: "cs-02",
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
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    _id: "cs-03",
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
    createdAt: nowIso,
    updatedAt: nowIso,
  },
];


const faqs: FaqItem[] = [
  {
    _id: "faq-01",
    question: "How quickly can QviSoft start a new project or IT onboarding?",
    answer:
      "For websites, mobile apps, and custom software, discovery and planning begin within 48 hours of kickoff. Managed IT and network onboardings typically complete within 10–14 business days with zero disruption to your staff.",
    order: 1,
  },
  {
    _id: "faq-02",
    question:
      "Do you handle government and educational institution projects (including GeM)?",
    answer:
      "Yes. We work with startups, SMBs, enterprises, educational institutions, and government departments—supporting formal fixed-price contracts, tender-based IT bids (such as GeM), campus digitization, and network setups.",
    order: 2,
  },
  {
    _id: "faq-03",
    question: "What happens during the free initial consultation?",
    answer:
      "You speak directly with a technical specialist who reviews your requirements, current systems, or security concerns and outlines a clear scope, milestone plan, and transparent pricing estimate.",
    order: 3,
  },
  {
    _id: "faq-04",
    question: "What engagement and pricing models do you offer?",
    answer:
      "We offer Project-Based builds, Fixed-Price Contracts, Monthly Maintenance plans, Independent Consulting, Long-Term Retainers, and Tender Contracts—so you can choose the model that fits your budget and governance rules.",
    order: 4,
  },
  {
    _id: "faq-05",
    question: "Who owns the source code, designs, and digital assets?",
    answer:
      "You retain 100% ownership of all custom source code, UI/UX files, brand creatives, digitized records, and domain/cloud accounts upon delivery.",
    order: 5,
  },
];


const demoUser = makeUser({
  id: "user-demo-01",
  name: "Aarav Mehta",
  email: "user@qvisoft.com",
  passwordHash: bcrypt.hashSync("User@12345", 10),
  company: "Northbridge Logistics",
  role: "user",
});

const adminUser = makeUser({
  id: "user-admin-01",
  name: "QviSoft Admin",
  email: "admin@qvisoft.com",
  passwordHash: bcrypt.hashSync("Admin@12345", 10),
  company: "QviSoft Technical Services",
  role: "admin",
});

const users: InMemoryUser[] = env.isProd ? [] : [demoUser, adminUser];

const consultations: ConsultationRecord[] = env.isProd
  ? []
  : [
  {
    _id: "con-01",
    name: demoUser.name,
    email: demoUser.email,
    company: demoUser.company,
    service: "Website Development",
    message:
      "We need a modern B2B shipment tracking portal with role-based customer logins and SEO-ready landing pages.",
    status: "in-review",
    notes: "Initial architecture scoping scheduled with web engineering lead.",
    userId: demoUser._id,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    _id: "con-02",
    name: demoUser.name,
    email: demoUser.email,
    company: demoUser.company,
    service: "Cybersecurity",
    message:
      "Looking for a quarterly endpoint hardening and firewall audit across 3 regional dispatch offices.",
    status: "scheduled",
    notes: "Discovery call confirmed for Thursday 11:00 AM.",
    userId: demoUser._id,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
  {
    _id: "con-03",
    name: "Priya Nair",
    email: "priya.nair@civiccampus.edu",
    company: "Civic Institute of Technology",
    service: "Data Entry & Digitization",
    message:
      "Requesting a proposal for digitizing 15 years of student examination registers and campus Wi-Fi upgrades.",
    status: "new",
    notes: "",
    userId: null,
    createdAt: nowIso,
    updatedAt: nowIso,
  },
];


export const inMemoryStore = {
  // Users
  findUserByEmail(email: string): InMemoryUser | undefined {
    return users.find((u) => u.email === email.toLowerCase());
  },
  findUserById(id: string): InMemoryUser | undefined {
    return users.find((u) => u._id === id);
  },
  async createUser(input: {
    name: string;
    email: string;
    password: string;
    company?: string;
  }): Promise<InMemoryUser> {
    const passwordHash = await bcrypt.hash(input.password, 10);
    const created = makeUser({
      name: input.name,
      email: input.email,
      passwordHash,
      company: input.company || "",
      role: "user",
    });
    users.push(created);
    return created;
  },

  // Services
  getServices(category?: string): CatalogServiceItem[] {
    const list =
      category && category !== "All"
        ? services.filter((s) => s.category === category)
        : services;
    return [...list].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  // Case Studies
  getCaseStudies(): CaseStudy[] {
    return [...caseStudies].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },
  createCaseStudy(input: CaseStudyPayload & { id: string }): CaseStudy {
    const ts = new Date().toISOString();
    const created: CaseStudy = {
      _id: makeId(),
      id: input.id,
      category: input.category,
      client: input.client,
      title: input.title,
      challenge: input.challenge,
      solution: input.solution,
      outcome: input.outcome,
      image: input.image || "",
      order: caseStudies.length + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    caseStudies.push(created);
    return created;
  },
  updateCaseStudy(
    id: string,
    patch: Partial<CaseStudyPayload>
  ): CaseStudy | null {
    const item = caseStudies.find((s) => s._id === id || s.id === id);
    if (!item) return null;
    if (typeof patch.category === "string" && patch.category.trim()) {
      item.category = patch.category.trim();
    }
    if (typeof patch.client === "string" && patch.client.trim()) {
      item.client = patch.client.trim();
    }
    if (typeof patch.title === "string" && patch.title.trim()) {
      item.title = patch.title.trim();
    }
    if (typeof patch.challenge === "string" && patch.challenge.trim()) {
      item.challenge = patch.challenge.trim();
    }
    if (typeof patch.solution === "string" && patch.solution.trim()) {
      item.solution = patch.solution.trim();
    }
    if (typeof patch.outcome === "string" && patch.outcome.trim()) {
      item.outcome = patch.outcome.trim();
    }
    if (typeof patch.image === "string") {
      item.image = patch.image.trim();
    }
    item.updatedAt = new Date().toISOString();
    return item;
  },
  deleteCaseStudy(id: string): boolean {
    const idx = caseStudies.findIndex((s) => s._id === id || s.id === id);
    if (idx === -1) return false;
    caseStudies.splice(idx, 1);
    return true;
  },

  // FAQs
  getFaqs(): FaqItem[] {
    return [...faqs].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  },

  // Consultations
  createConsultation(
    input: CreateConsultationPayload & { userId?: string | null }
  ): ConsultationRecord {
    const ts = new Date().toISOString();
    const record: ConsultationRecord = {
      _id: makeId(),
      name: input.name,
      email: input.email,
      company: input.company || "",
      service: input.service,
      message: input.message,
      status: "new",
      notes: "",
      userId: input.userId ?? null,
      createdAt: ts,
      updatedAt: ts,
    };
    consultations.unshift(record);
    return record;
  },
  getConsultations(params: {
    userId?: string;
    isAdmin: boolean;
    status?: string;
    page: number;
    limit: number;
  }): ConsultationRecord[] {
    let list = [...consultations];
    if (!params.isAdmin) {
      list = list.filter((c) => c.userId && c.userId === params.userId);
    }
    if (params.status && params.status !== "all") {
      list = list.filter((c) => c.status === params.status);
    }
    list.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    const skip = (params.page - 1) * params.limit;
    return list.slice(skip, skip + params.limit);
  },
  getConsultationById(id: string): ConsultationRecord | undefined {
    return consultations.find((c) => c._id === id);
  },
  updateConsultation(
    id: string,
    patch: UpdateConsultationPayload & { isAdmin: boolean }
  ): ConsultationRecord | null {
    const doc = consultations.find((c) => c._id === id);
    if (!doc) return null;
    if (typeof patch.company === "string") {
      doc.company = patch.company.trim();
    }
    if (typeof patch.service === "string" && patch.service.trim()) {
      doc.service = patch.service.trim();
    }
    if (typeof patch.message === "string") {
      doc.message = patch.message.trim();
    }
    if (patch.isAdmin) {
      if (patch.status) {
        doc.status = patch.status as ConsultationStatus;
      }
      if (typeof patch.notes === "string") {
        doc.notes = patch.notes.trim();
      }
    } else if (patch.status === "archived") {
      doc.status = "archived";
    }
    doc.updatedAt = new Date().toISOString();
    return doc;
  },
  deleteConsultation(id: string): boolean {
    const idx = consultations.findIndex((c) => c._id === id);
    if (idx === -1) return false;
    consultations.splice(idx, 1);
    return true;
  },
};
