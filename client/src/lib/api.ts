import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  AuthResponse,
  CaseStudy,
  CaseStudyPayload,
  CatalogServiceItem,
  ConsultationRecord,
  CreateConsultationPayload,
  FaqItem,
  HealthResponse,
  LoginPayload,
  RegisterPayload,
  SessionResponse,
  UpdateConsultationPayload,
} from "../../../shared/types";

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string>
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiSuccessResponse<T>> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  headers.set("Accept", "application/json");
  headers.set("X-Requested-With", "QviSoft-Client");

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  let payload: ApiSuccessResponse<T> | ApiErrorResponse | null = null;
  try {
    payload = (await response.json()) as
      | ApiSuccessResponse<T>
      | ApiErrorResponse;
  } catch {
    payload = null;
  }

  if (!response.ok || !payload || !payload.success) {
    const errPayload = payload as ApiErrorResponse | null;
    throw new ApiClientError(
      errPayload?.message || `Request failed with status ${response.status}`,
      response.status,
      errPayload?.errors
    );
  }

  return payload;
}

export const api = {
  health: () => request<HealthResponse>("/api/health"),

  auth: {
    register: (data: RegisterPayload) =>
      request<AuthResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    login: (data: LoginPayload) =>
      request<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    logout: () =>
      request<null>("/api/auth/logout", {
        method: "POST",
      }),
    session: () => request<SessionResponse>("/api/auth/session"),
    me: () => request<AuthResponse>("/api/auth/me"),
  },

  content: {
    getServices: (category?: string) => {
      const qs =
        category && category !== "All"
          ? `?category=${encodeURIComponent(category)}`
          : "";
      return request<CatalogServiceItem[]>(`/api/services${qs}`);
    },
    getCaseStudies: () => request<CaseStudy[]>("/api/case-studies"),
    createCaseStudy: (data: CaseStudyPayload) =>
      request<CaseStudy>("/api/case-studies", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    updateCaseStudy: (id: string, data: Partial<CaseStudyPayload>) =>
      request<CaseStudy>(`/api/case-studies/${encodeURIComponent(id)}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    deleteCaseStudy: (id: string) =>
      request<{ deletedId: string }>(
        `/api/case-studies/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      ),
    getFaqs: () => request<FaqItem[]>("/api/faqs"),
  },

  consultations: {
    create: (data: CreateConsultationPayload) =>
      request<ConsultationRecord>("/api/consultations", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    list: (status?: string) => {
      const qs =
        status && status !== "all"
          ? `?status=${encodeURIComponent(status)}`
          : "";
      return request<ConsultationRecord[]>(`/api/consultations${qs}`);
    },
    getById: (id: string) =>
      request<ConsultationRecord>(
        `/api/consultations/${encodeURIComponent(id)}`
      ),
    update: (id: string, data: UpdateConsultationPayload) =>
      request<ConsultationRecord>(
        `/api/consultations/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          body: JSON.stringify(data),
        }
      ),
    remove: (id: string) =>
      request<{ deletedId: string }>(
        `/api/consultations/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
        }
      ),
  },
};
