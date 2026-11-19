// Copies the backend's OpenAPI document into openapi/openapi.json, which the repository keeps, so
// builds and checks never need the backend running. OPENAPI_URL points elsewhere when needed.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const url = process.env.OPENAPI_URL ?? 'http://127.0.0.1:8000/docs/api.json';

const response = await fetch(url);
if (!response.ok) {
  console.error(`Could not read ${url}: ${response.status} ${response.statusText}`);
  process.exit(1);
}
const doc = await response.json();
writeFileSync(join(rootDir, 'openapi', 'openapi.json'), `${JSON.stringify(doc, null, 2)}\n`);
console.log(
  `openapi/openapi.json written from ${url}. Next: pnpm api:check, then pnpm api:generate.`,
);
