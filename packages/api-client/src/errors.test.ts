import { ar } from '@app/shared';
import { describe, expect, it } from 'vitest';

import { ApiError, normalizeFetchError, normalizeHttpError } from './errors';
import { createApiClient } from './http';

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function fakeFetch(response: Response | (() => Response)) {
  const calls: { url: string; init: RequestInit | undefined }[] = [];
  const fetchImpl: typeof fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    calls.push({ url, init });
    return Promise.resolve(typeof response === 'function' ? response() : response);
  };
  return { calls, fetchImpl };
}

describe('normalizeHttpError', () => {
  it('maps a 401 without a body to the Arabic unauthorized message', async () => {
    const error = await normalizeHttpError(new Response(null, { status: 401 }));
    expect(error).toBeInstanceOf(ApiError);
    expect(error.code).toBe('unauthorized');
    expect(error.message).toBe(ar.apiErrors.unauthorized);
    expect(error.status).toBe(401);
    expect(error.fieldErrors).toEqual([]);
  });

  it('keeps a backend code and message when the code is unknown to us', async () => {
    const error = await normalizeHttpError(
      jsonResponse(409, { code: 'ITEM_CODE_TAKEN', message: 'رمز العنصر مستخدم مسبقًا.' }),
    );
    expect(error.code).toBe('ITEM_CODE_TAKEN');
    expect(error.message).toBe('رمز العنصر مستخدم مسبقًا.');
    expect(error.status).toBe(409);
  });

  it('prefers our Arabic message over the backend message for known codes', async () => {
    const error = await normalizeHttpError(
      jsonResponse(500, { code: 'server', message: 'Internal Server Error' }),
    );
    expect(error.message).toBe(ar.apiErrors.server);
  });

  it('normalizes field errors and drops malformed entries', async () => {
    const error = await normalizeHttpError(
      jsonResponse(422, {
        code: 'validation',
        fieldErrors: [
          { field: 'code', message: 'رمز العنصر مطلوب.' },
          'junk',
          { field: 7, message: 'bad' },
        ],
      }),
    );
    expect(error.fieldErrors).toEqual([{ field: 'code', message: 'رمز العنصر مطلوب.' }]);
    expect(error.message).toBe(ar.apiErrors.validation);
  });

  it('treats an HTML error body as a server error', async () => {
    const error = await normalizeHttpError(
      new Response('<html>oops</html>', { status: 502, headers: { 'Content-Type': 'text/html' } }),
    );
    expect(error.code).toBe('server');
    expect(error.message).toBe(ar.apiErrors.server);
  });
});

describe('normalizeFetchError', () => {
  it('maps transport failures to the Arabic network message', () => {
    const error = normalizeFetchError(new TypeError('Failed to fetch'));
    expect(error.code).toBe('network');
    expect(error.message).toBe(ar.apiErrors.network);
  });
});

describe('apiClient', () => {
  it('returns parsed JSON bodies and undefined for 204 responses', async () => {
    const { fetchImpl } = fakeFetch(jsonResponse(200, { ok: true }));
    const client = createApiClient({ baseUrl: '/api', fetchImpl });
    await expect(client.get('/health')).resolves.toEqual({ ok: true });

    const empty = createApiClient({
      baseUrl: '/api',
      fetchImpl: fakeFetch(new Response(null, { status: 204 })).fetchImpl,
    });
    await expect(empty.delete('/things/1')).resolves.toBeUndefined();
  });

  it('attaches the auth header and serializes query params into the URL', async () => {
    const { calls, fetchImpl } = fakeFetch(new Response(null, { status: 204 }));
    const client = createApiClient({
      baseUrl: '/api/',
      getAuthToken: () => 'token-123',
      fetchImpl,
    });
    await client.get('/items', { query: { page: 1, pageSize: 20, search: undefined } });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe('/api/items?page=1&pageSize=20');
    expect(new Headers(calls[0]?.init?.headers).get('Authorization')).toBe('Bearer token-123');
  });

  it('serializes JSON request bodies for mutations', async () => {
    const { calls, fetchImpl } = fakeFetch(jsonResponse(201, { id: 'c-1' }));
    const client = createApiClient({ baseUrl: '/api', fetchImpl });
    const created = await client.post<{ id: string }>('/items', { name: 'سالم' });

    expect(created).toEqual({ id: 'c-1' });
    expect(calls[0]?.init?.method).toBe('POST');
    expect(calls[0]?.init?.body).toBe('{"name":"سالم"}');
    expect(new Headers(calls[0]?.init?.headers).get('Content-Type')).toBe('application/json');
  });

  it('re-propagates aborts unchanged for query cancellation', async () => {
    const abort = new DOMException('This operation was aborted', 'AbortError');
    const client = createApiClient({ baseUrl: '/api', fetchImpl: () => Promise.reject(abort) });
    await expect(client.get('/slow')).rejects.toBe(abort);
  });

  it('rejects with invalid_response when a success body is not JSON', async () => {
    const client = createApiClient({
      baseUrl: '/api',
      fetchImpl: fakeFetch(new Response('<html>', { status: 200 })).fetchImpl,
    });
    await expect(client.get('/broken')).rejects.toMatchObject({
      code: 'invalid_response',
      message: ar.apiErrors.invalidResponse,
    });
  });
});

it.todo('refreshes the session after a 401 response (TODO(baraa))');
it.todo('retries queued writes after reconnect (TODO(baraa))');
