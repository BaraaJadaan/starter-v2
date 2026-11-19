import { invalidResponseError, normalizeFetchError, normalizeHttpError } from './errors';

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type QueryParams = Record<string, string | number | boolean | undefined>;

export interface ApiRequestOptions {
  method?: HttpMethod;
  body?: unknown;
  query?: QueryParams;
  headers?: Record<string, string>;
  signal?: AbortSignal;
}

export interface ApiClientConfig {
  baseUrl: string;
  getAuthToken?: () => string | null | undefined;
  fetchImpl?: typeof fetch;
}

export interface ApiClient {
  request<T>(path: string, options?: ApiRequestOptions): Promise<T>;
  get<T>(path: string, options?: ApiRequestOptions): Promise<T>;
  post<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T>;
  put<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: ApiRequestOptions): Promise<T>;
  delete<T>(path: string, options?: ApiRequestOptions): Promise<T>;
  /** A path that carries its own query (Orval builds it), sent with this client's base URL, token and errors. */
  send<T>(pathWithQuery: string, init?: RequestInit): Promise<T>;
}

function buildUrl(baseUrl: string, path: string, query?: QueryParams): string {
  const base = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) search.set(key, String(value));
  }
  const suffix = search.size > 0 ? `?${search.toString()}` : '';
  return `${base}${normalizedPath}${suffix}`;
}

async function readSuccessBody<T>(response: Response): Promise<T> {
  if (response.status === 204 || response.status === 205) return undefined as T;
  const text = await response.text();
  if (text === '') return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw invalidResponseError(response.status);
  }
}

export function createApiClient(config: ApiClientConfig): ApiClient {
  const doFetch: typeof fetch = config.fetchImpl ?? ((input, init) => fetch(input, init));

  async function send<T>(pathWithQuery: string, init: RequestInit = {}): Promise<T> {
    const headers = new Headers(init.headers);
    const token = config.getAuthToken?.();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    let response: Response;
    try {
      response = await doFetch(buildUrl(config.baseUrl, pathWithQuery), { ...init, headers });
    } catch (error) {
      throw normalizeFetchError(error);
    }
    if (!response.ok) {
      throw await normalizeHttpError(response);
    }
    return readSuccessBody<T>(response);
  }

  async function request<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
    const headers = new Headers(options.headers);
    if (options.body !== undefined) headers.set('Content-Type', 'application/json');
    const token = config.getAuthToken?.();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const init: RequestInit = {
      method: options.method ?? 'GET',
      headers,
      signal: options.signal,
    };
    if (options.body !== undefined) init.body = JSON.stringify(options.body);

    let response: Response;
    try {
      response = await doFetch(buildUrl(config.baseUrl, path, options.query), init);
    } catch (error) {
      throw normalizeFetchError(error);
    }

    if (!response.ok) {
      throw await normalizeHttpError(response);
    }
    return readSuccessBody<T>(response);
  }

  return {
    request,
    send,
    get: (path, options) => request(path, options),
    post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
    put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
    patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
    delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
  };
}

function resolveDefaultBaseUrl(): string {
  const meta = import.meta as ImportMeta & { env?: { VITE_API_BASE_URL?: string } };
  return meta.env?.VITE_API_BASE_URL ?? '/api';
}

export const apiClient = createApiClient({
  baseUrl: resolveDefaultBaseUrl(),
  // TODO(baraa): wire the auth token getter and 401 session refresh once auth lands.
});

/**
 * The mutator every generated function calls (`orval.config.mjs`), so generated and hand-written
 * requests share one base URL, token and error shape.
 */
export function apiFetch<T>(pathWithQuery: string, init?: RequestInit): Promise<T> {
  return apiClient.send<T>(pathWithQuery, init);
}
