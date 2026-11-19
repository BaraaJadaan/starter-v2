import { ar } from '@app/shared';

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiErrorInit {
  code: string;
  message: string;
  fieldErrors?: FieldError[];
  status?: number;
}

export class ApiError extends Error {
  readonly code: string;
  readonly fieldErrors: FieldError[];
  readonly status?: number;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = 'ApiError';
    this.code = init.code;
    this.fieldErrors = init.fieldErrors ?? [];
    this.status = init.status;
  }
}

function messageForCode(code: string): string | undefined {
  const messages: Record<string, string> = ar.apiErrors;
  return messages[code];
}

function fallbackCode(status: number): string {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'notFound';
  if (status === 400 || status === 422) return 'validation';
  if (status >= 500) return 'server';
  return 'unknown';
}

function toFieldErrors(value: unknown): FieldError[] {
  if (!Array.isArray(value)) return [];
  const result: FieldError[] = [];
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue;
    const record = item as Record<string, unknown>;
    if (typeof record.field === 'string' && typeof record.message === 'string') {
      result.push({ field: record.field, message: record.message });
    }
  }
  return result;
}

async function readErrorBody(response: Response): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await response.json();
    return typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function normalizeHttpError(response: Response): Promise<ApiError> {
  const body = await readErrorBody(response);
  const bodyCode = typeof body?.code === 'string' ? body.code : null;
  const code = bodyCode ?? fallbackCode(response.status);
  const bodyMessage = typeof body?.message === 'string' ? body.message : null;
  const message = messageForCode(code) ?? bodyMessage ?? ar.apiErrors.unknown;
  return new ApiError({
    code,
    message,
    fieldErrors: toFieldErrors(body?.fieldErrors),
    status: response.status,
  });
}

export function normalizeFetchError(error: unknown): ApiError {
  if (error instanceof Error && error.name === 'AbortError') throw error;
  return new ApiError({ code: 'network', message: ar.apiErrors.network });
}

export function invalidResponseError(status: number): ApiError {
  return new ApiError({
    code: 'invalid_response',
    message: ar.apiErrors.invalidResponse,
    status,
  });
}
