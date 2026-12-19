import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import type {
  CaseStudy,
  CatalogServiceItem,
  FaqItem,
  ServiceCategory,
} from "../../../shared/types";
import { isDatabaseConnected } from "../config/db";
import { inMemoryStore } from "../data/inMemoryStore";
import { CaseStudyModel } from "../models/CaseStudy";
import { FaqModel } from "../models/Faq";
import { ServiceCatalog } from "../models/ServiceCatalog";

const MCP_SERVER_NAME = "in.qvisoftt/qvisoft-public";
const MCP_SERVER_VERSION = "1.0.0";
const SERVICE_CATEGORIES = [
  "Engineering & QA",
  "Design & Digital Growth",
  "Security & IT Operations",
] as const satisfies readonly ServiceCategory[];

function toToolResult(data: unknown) {
  return {
    content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
  };
}

async function loadServices(
  category?: ServiceCategory | "All"
): Promise<CatalogServiceItem[]> {
  if (!isDatabaseConnected()) {
    return inMemoryStore.getServices(category);
  }

  const filter = category && category !== "All" ? { category } : {};
  const services = await ServiceCatalog.find(filter)
    .sort({ order: 1, number: 1 })
    .lean();

  return services.map((service) => ({
    _id: String(service._id),
    number: service.number,
    id: service.id,
    title: service.title,
    subtitle: service.subtitle,
    description: service.description,
    category: service.category,
    icon: service.icon,
    order: service.order,
  }));
}

async function loadCaseStudies(limit: number): Promise<CaseStudy[]> {
  if (!isDatabaseConnected()) {
    return inMemoryStore.getCaseStudies().slice(0, limit);
  }

  const studies = await CaseStudyModel.find()
    .sort({ order: 1, createdAt: -1 })
    .limit(limit)
    .lean();

  return studies.map((study) => ({
    _id: String(study._id),
    id: study.id,
    category: study.category,
    client: study.client,
    title: study.title,
    challenge: study.challenge,
    solution: study.solution,
    outcome: study.outcome,
    image: study.image || "",
    order: study.order,
    createdAt: study.createdAt?.toISOString(),
    updatedAt: study.updatedAt?.toISOString(),
  }));
}

async function loadFaqs(limit: number): Promise<FaqItem[]> {
  if (!isDatabaseConnected()) {
    return inMemoryStore.getFaqs().slice(0, limit);
  }

  const faqs = await FaqModel.find().sort({ order: 1 }).limit(limit).lean();
  return faqs.map((faq) => ({
    _id: String(faq._id),
    question: faq.question,
    answer: faq.answer,
    order: faq.order,
  }));
}

export function createQviSoftMcpServer(): McpServer {
  const server = new McpServer(
    { name: MCP_SERVER_NAME, version: MCP_SERVER_VERSION },
    {
      capabilities: { tools: {} },
      instructions:
        "This server provides read-only access to QviSoft's public services, case studies, and FAQs.",
    }
  );

  server.registerTool(
    "list_services",
    {
      title: "List QviSoft services",
      description:
        "List public QviSoft services, optionally filtered by category.",
      inputSchema: z.object({
        category: z.enum([...SERVICE_CATEGORIES, "All"]).optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ category }) => toToolResult(await loadServices(category))
  );

  server.registerTool(
    "list_case_studies",
    {
      title: "List QviSoft case studies",
      description:
        "List public QviSoft case studies, with a maximum of 50 results.",
      inputSchema: z.object({
        limit: z.number().int().min(1).max(50).optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ limit }) => toToolResult(await loadCaseStudies(limit ?? 20))
  );

  server.registerTool(
    "list_faqs",
    {
      title: "List QviSoft FAQs",
      description:
        "List public QviSoft frequently asked questions, with a maximum of 50 results.",
      inputSchema: z.object({
        limit: z.number().int().min(1).max(50).optional(),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ limit }) => toToolResult(await loadFaqs(limit ?? 20))
  );

  return server;
}

export const MCP_SERVER_CARD = {
  $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  name: MCP_SERVER_NAME,
  version: MCP_SERVER_VERSION,
  title: "QviSoft Public Information",
  description:
    "Read-only access to QviSoft public services, case studies, and FAQs.",
  websiteUrl: "https://qvisoftt.in/",
  capabilities: { tools: {} },
  remotes: [
    {
      type: "streamable-http",
      url: "https://qvisoftt.in/mcp",
      supportedProtocolVersions: ["2025-11-25"],
    },
  ],
} as const;
