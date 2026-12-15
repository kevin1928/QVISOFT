export interface NavLink {
  label: string;
  href: string;
}

export type ServiceIconType = "server" | "cloud" | "shield" | "code";

export type CatalogIconType =
  | "globe"
  | "smartphone"
  | "layout"
  | "palette"
  | "megaphone"
  | "search"
  | "shield"
  | "bug"
  | "headset"
  | "database"
  | "network"
  | "video";

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  bullets: string[];
  icon: ServiceIconType;
}

export interface CatalogServiceItem {
  number: string;
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: "Engineering & QA" | "Design & Digital Growth" | "Security & IT Operations";
  icon: CatalogIconType;
}

export interface NumberedCardItem {
  number: string;
  title: string;
  description: string;
}

export interface ProblemSolutionItem {
  problem: string;
  solution: string;
  impact: string;
}

export interface TrustMetric {
  value: string;
  label: string;
  detail: string;
}

export interface TrustPillar {
  title: string;
  description: string;
}

export interface CaseStudy {
  id: string;
  category: string;
  client: string;
  title: string;
  challenge: string;
  solution: string;
  outcome: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SITE_META = {
  brandName: "QviSoft",
  brandSubline: "Technical Services",
  fullName: "QviSoft Technical Services",
  title: "QviSoft Technical Services | Technology That Fits Your Business",
  description:
    "Custom IT services, software development, websites, mobile apps, cybersecurity, UI/UX, SEO, and managed IT support for businesses and government organisations.",
  copyrightYear: 2026,
};

export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Process", href: "/process" },
  { label: "About Us", href: "/about" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Contact", href: "/contact" },
];

export const HERO_CONTENT = {
  headline: "QviSoft Technical Services:\nEmpowering Innovation.",
  subheadline:
    "Technology that fits your business — custom IT services and software for businesses and government organisations.",
  ctaLabel: "Get A Free Consultation",
};

export const SERVICES: ServiceItem[] = [
  {
    id: "managed-it",
    title: "Managed IT Services",
    description:
      "Proactive 24/7 infrastructure monitoring, network management, and ongoing technical support to eliminate downtime.",
    bullets: [
      "IT Support & Maintenance",
      "Network Setup & Monitoring",
    ],
    icon: "server",
  },
  {
    id: "cloud-solutions",
    title: "Cloud & Digital Growth",
    description:
      "Resilient portals, search-engine optimization, and digital campaigns engineered to strengthen your online presence.",
    bullets: [
      "Websites, Portals & SEO",
      "Digital Marketing & Video",
    ],
    icon: "cloud",
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity & QA",
    description:
      "Comprehensive security audits, endpoint protection, and rigorous software testing before every release.",
    bullets: [
      "Security Audits & Protection",
      "Software Testing & Bug Detection",
    ],
    icon: "shield",
  },
  {
    id: "custom-software",
    title: "Custom Software & Design",
    description:
      "End-to-end web, Android, and iOS applications paired with usable UI/UX design and record digitization.",
    bullets: [
      "Web, Android & iOS Apps",
      "UI/UX, Branding & Digitization",
    ],
    icon: "code",
  },
];

export const COMPANY_PURPOSE = {
  tagline: "Technology that fits your business",
  subtitle:
    "Custom IT services and software built for growing businesses, educational institutions, and government organisations.",
  pillars: [
    {
      number: "01",
      title: "Why We Exist",
      description:
        "Many organisations need dependable technology but lack the in-house team to build, secure, and run it day to day.",
    },
    {
      number: "02",
      title: "Needs We Address",
      description:
        "Websites, mobile and web applications, cybersecurity, digitization, and IT support delivered on time and within budget.",
    },
    {
      number: "03",
      title: "Value We Deliver",
      description:
        "Working, secure, maintainable technology backed by honest timelines and clear communication throughout every stage.",
    },
  ] satisfies NumberedCardItem[],
  vision:
    "To become a trusted IT partner for businesses and public institutions, known for dependable execution and long-term reliability.",
  mission:
    "To deliver quality, affordable IT solutions through clear processes, honest communication, and continued post-launch support.",
};

export const FULL_SERVICE_CATALOG: CatalogServiceItem[] = [
  {
    number: "01",
    id: "website-development",
    title: "Website Development",
    subtitle: "Business sites and portals",
    description:
      "Fast, responsive corporate websites, institutional portals, and lead-capture platforms tailored to your brand.",
    category: "Engineering & QA",
    icon: "globe",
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
  },
];

export const TARGET_AUDIENCE: NumberedCardItem[] = [
  {
    number: "01",
    title: "Startups",
    description:
      "Fast, affordable MVPs, product UI/UX, and credible brand presence to launch and validate quickly.",
  },
  {
    number: "02",
    title: "Small & Medium Businesses",
    description:
      "Business websites, mobile apps, SEO, digital marketing, and dependable ongoing IT support.",
  },
  {
    number: "03",
    title: "Enterprises",
    description:
      "Custom software engineering, QA automation, security hardening, and legacy system upgrades.",
  },
  {
    number: "04",
    title: "Educational Institutions",
    description:
      "Student & faculty portals, large-scale record digitization, and reliable campus network setups.",
  },
  {
    number: "05",
    title: "Government Departments",
    description:
      "Compliant tender-based IT, digitization, and software delivery via public procurement portals such as GeM.",
  },
];

export const PROBLEMS_SOLVED: ProblemSolutionItem[] = [
  {
    problem: "No online presence",
    solution: "Professional website with SEO and lead capture",
    impact: "Turn searches into inbound inquiries with fast mobile-first design.",
  },
  {
    problem: "Manual, paper-based work",
    solution: "Custom software and data digitization",
    impact: "Replace scattered registers and spreadsheets with searchable workflows.",
  },
  {
    problem: "Security and downtime risks",
    solution: "Audits, monitoring and IT support",
    impact: "Prevent costly outages and protect institutional and customer data.",
  },
  {
    problem: "Unclear tech vendors and costs",
    solution: "Fixed scope, milestones and transparent reporting",
    impact: "Know exactly what is shipping, when it delivers, and what it costs.",
  },
];

export const ENGAGEMENT_MODELS: NumberedCardItem[] = [
  {
    number: "01",
    title: "Project-Based",
    description: "One-time builds quoted cleanly per defined functional requirement.",
  },
  {
    number: "02",
    title: "Fixed-Price Contracts",
    description: "Locked scope, milestone schedule, and predictable total budget.",
  },
  {
    number: "03",
    title: "Monthly Maintenance",
    description: "Ongoing technical support, backups, updates, and uptime monitoring plans.",
  },
  {
    number: "04",
    title: "Consulting",
    description: "Independent technology advisory, architecture reviews, and security assessments.",
  },
  {
    number: "05",
    title: "Long-Term Partnerships",
    description: "Dedicated retainers covering continuous product, marketing, and IT needs.",
  },
  {
    number: "06",
    title: "Tender Contracts",
    description: "Structured government and institutional IT delivery won through formal bidding (e.g. GeM).",
  },
];

export const WORK_PROCESS: NumberedCardItem[] = [
  {
    number: "01",
    title: "Requirement Analysis",
    description: "Understand operational needs, constraints, and business goals.",
  },
  {
    number: "02",
    title: "Planning",
    description: "Define technical scope, milestone timeline, and transparent budget.",
  },
  {
    number: "03",
    title: "Design",
    description: "Craft clear wireframes, brand alignment, and usable UI/UX.",
  },
  {
    number: "04",
    title: "Development",
    description: "Build websites, apps, or infrastructure in reviewable stages.",
  },
  {
    number: "05",
    title: "Testing",
    description: "Run structured QA, fix bugs, and verify security & performance.",
  },
  {
    number: "06",
    title: "Deployment",
    description: "Execute controlled, zero-disruption production launches.",
  },
  {
    number: "07",
    title: "Maintenance",
    description: "Provide ongoing technical support, updates, and monitoring.",
  },
];

export const TRUST_METRICS: TrustMetric[] = [
  {
    value: "99.9%",
    label: "Uptime SLA",
    detail: "Redundant monitoring and proactive remediation keep mission-critical systems online.",
  },
  {
    value: "< 15 min",
    label: "Avg. Incident Response",
    detail: "Direct escalation to senior infrastructure and security engineers without tier-1 runarounds.",
  },
  {
    value: "150+",
    label: "Projects Delivered",
    detail: "Websites, custom apps, security audits, and digitization initiatives shipped on schedule.",
  },
  {
    value: "24/7/365",
    label: "Monitoring & Support",
    detail: "Continuous telemetry, threat protection, and dependable post-go-live assistance.",
  },
];

export const CLIENT_COMMITMENTS: NumberedCardItem[] = [
  {
    number: "01",
    title: "Quality",
    description: "Tested work verified against QA checklists before every delivery.",
  },
  {
    number: "02",
    title: "Transparent Communication",
    description: "Regular milestone updates and clear documentation with no surprises.",
  },
  {
    number: "03",
    title: "Custom Solutions",
    description: "Built specifically around your operational workflows and requirements.",
  },
  {
    number: "04",
    title: "Reliable Delivery",
    description: "Realistic timelines and tracked milestones from kickoff to launch.",
  },
  {
    number: "05",
    title: "Cost-Effectiveness",
    description: "Clear, competitive pricing with zero hidden costs or scope traps.",
  },
  {
    number: "06",
    title: "Ongoing Support",
    description: "Dedicated technical help available long after go-live.",
  },
];

export const GROWTH_ROADMAP = {
  shortTerm: {
    horizon: "Short Term (0–12 Months)",
    title: "Core Foundation & Public Sector Readiness",
    items: [
      "Build and scale a multidisciplinary core engineering, QA, and design team",
      "Deliver high-impact client projects across web, mobile, and IT support",
      "Document verified case studies and repeatable QA delivery playbooks",
      "Complete registration on GeM and government e-procurement tender portals",
    ],
  },
  longTerm: {
    horizon: "Long Term (2–5 Years)",
    title: "Institutional Scale & Proprietary Products",
    items: [
      "Establish a durable client base across SMBs, enterprises, and public bodies",
      "Expand specialized cybersecurity, cloud, and managed network capabilities",
      "Grow recurring retainer partnerships and multi-year tender contracts",
      "Develop proprietary SaaS and productivity products tailored to key sectors",
    ],
  },
  drivers: [
    {
      number: "01",
      title: "Client Relationships",
      description: "Consistent on-time delivery that earns long-term repeat work.",
    },
    {
      number: "02",
      title: "Referrals",
      description: "Satisfied business and institutional clients introducing new partners.",
    },
    {
      number: "03",
      title: "Digital Presence",
      description: "High-converting web platforms, SEO visibility, and educational content.",
    },
    {
      number: "04",
      title: "Strategic Partnerships",
      description: "Collaborative delivery alongside hardware vendors and domain agencies.",
    },
    {
      number: "05",
      title: "Service Expansion",
      description: "Adding deeper technical capabilities as client demand and team grow.",
    },
    {
      number: "06",
      title: "Continuous Improvement",
      description: "Post-project retrospectives that continuously refine delivery speed and quality.",
    },
  ] satisfies NumberedCardItem[],
};

export const CASE_STUDIES: CaseStudy[] = [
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
  },
];

export const FAQS: FaqItem[] = [
  {
    question: "How quickly can QviSoft start a new project or IT onboarding?",
    answer:
      "For websites, mobile apps, and custom software, discovery and planning begin within 48 hours of kickoff. Managed IT and network onboardings typically complete within 10–14 business days with zero disruption to your staff.",
  },
  {
    question: "Do you handle government and educational institution projects (including GeM)?",
    answer:
      "Yes. We work with startups, SMBs, enterprises, educational institutions, and government departments—supporting formal fixed-price contracts, tender-based IT bids (such as GeM), campus digitization, and network setups.",
  },
  {
    question: "What happens during the free initial consultation?",
    answer:
      "You speak directly with a technical specialist who reviews your requirements, current systems, or security concerns and outlines a clear scope, milestone plan, and transparent pricing estimate.",
  },
  {
    question: "What engagement and pricing models do you offer?",
    answer:
      "We offer Project-Based builds, Fixed-Price Contracts, Monthly Maintenance plans, Independent Consulting, Long-Term Retainers, and Tender Contracts—so you can choose the model that fits your budget and governance rules.",
  },
  {
    question: "Who owns the source code, designs, and digital assets?",
    answer:
      "You retain 100% ownership of all custom source code, UI/UX files, brand creatives, digitized records, and domain/cloud accounts upon delivery.",
  },
];

export const CONTACT_DETAILS = {
  phone: "+1 (617) 555-0194",
  phoneHref: "tel:+16175550194",
  email: "contact@qvisoft.com",
  emailHref: "mailto:contact@qvisoft.com",
  website: "www.qvisoft.com",
  location: "Serving Businesses & Public Institutions Worldwide",
  hours: "Mon–Sat 9:00 AM – 7:00 PM (24/7 Critical Support)",
};
