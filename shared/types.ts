export type UserRole = "user" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  company?: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: AuthUser;
  token?: string;
  message?: string;
}

export interface SessionResponse {
  user: AuthUser | null;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  company?: string;
}

export interface CreateAdminPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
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

export type ServiceCategory =
  | "Engineering & QA"
  | "Design & Digital Growth"
  | "Security & IT Operations";

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  bullets: string[];
  icon: ServiceIconType;
}

export interface CatalogServiceItem {
  _id?: string;
  number: string;
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: ServiceCategory;
  icon: CatalogIconType;
  order?: number;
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

export interface CaseStudy {
  _id?: string;
  id: string;
  category: string;
  client: string;
  title: string;
  challenge: string;
  solution: string;
  outcome: string;
  image?: string;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CaseStudyPayload {
  category: string;
  client: string;
  title: string;
  challenge: string;
  solution: string;
  outcome: string;
  image?: string;
}

export interface FaqItem {
  _id?: string;
  question: string;
  answer: string;
  order?: number;
}

export type ConsultationStatus = "new" | "in-review" | "scheduled" | "archived";

export interface ConsultationRecord {
  _id: string;
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  status: ConsultationStatus;
  notes?: string;
  userId?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateConsultationPayload {
  name: string;
  email: string;
  company?: string;
  service: string;
  message: string;
}

export interface UpdateConsultationPayload {
  service?: string;
  company?: string;
  message?: string;
  status?: ConsultationStatus;
  notes?: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string>;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  timestamp: string;
  uptimeSeconds: number;
  database: {
    state: "connected" | "disconnected" | "connecting" | "disconnecting";
    readyState: number;
  };
}
