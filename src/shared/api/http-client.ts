export interface ValidationErrorItem {
  field: string;
  message: string;
  code?: string | null;
}

export interface ProblemDetailBody {
  code: string;
  title: string;
  message: string;
  trace_id?: string | null;
}

export interface ValidationProblemBody extends ProblemDetailBody {
  errors: ValidationErrorItem[];
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;
  readonly traceId?: string | null;
  readonly errors?: ValidationErrorItem[];

  constructor(status: number, body: ProblemDetailBody | ValidationProblemBody) {
    super(body.message);
    this.name = "ApiError";
    this.status = status;
    this.code = body.code;
    this.title = body.title;
    this.traceId = body.trace_id;
    this.errors = "errors" in body ? body.errors : undefined;
  }

  get isValidationError(): boolean {
    return this.status === 422;
  }
}

const BASE_URL = "/api/v1";

async function request<TResponse>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<TResponse> {
  const { json, headers, ...rest } = init;

  const response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: {
      Accept: "application/json",
      ...(json !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  });

  if (!response.ok) {
    let body: ProblemDetailBody | ValidationProblemBody;
    try {
      body = await response.json();
    } catch {
      body = {
        code: "unknown_error",
        title: "Неизвестная ошибка",
        message: `Запрос завершился с ошибкой ${response.status}`,
      };
    }
    throw new ApiError(response.status, body);
  }

  if (response.status === 204) {
    return undefined as TResponse;
  }

  return (await response.json()) as TResponse;
}

export const httpClient = {
  get<TResponse>(path: string): Promise<TResponse> {
    return request<TResponse>(path, { method: "GET" });
  },
  post<TResponse>(path: string, json?: unknown): Promise<TResponse> {
    return request<TResponse>(path, { method: "POST", json });
  },
};
