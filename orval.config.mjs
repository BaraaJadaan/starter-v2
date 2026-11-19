import { defineConfig } from 'orval';

// The client's types and request functions come from the backend's OpenAPI document (ADR 0016).
// `openapi/patches.mjs` fixes the document's known gaps first; `pnpm api:check` lists what's open.
export default defineConfig({
  api: {
    input: {
      target: './openapi/openapi.json',
      override: { transformer: './openapi/patches.mjs' },
    },
    output: {
      mode: 'tags-split',
      target: './packages/api-client/src/generated/endpoints',
      schemas: './packages/api-client/src/generated/models',
      client: 'fetch',
      clean: true,
      override: {
        mutator: { path: './packages/api-client/src/http.ts', name: 'apiFetch' },
        fetch: { includeHttpResponseReturnType: false },
      },
    },
  },
});
