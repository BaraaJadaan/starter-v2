// Checks the backend's OpenAPI document, patched, before code is generated from it: every
// operation named, every response typed, nothing that would generate as `unknown`. What it finds
// goes to the backend developer; `openapi/known-gaps.json` holds what is accepted meanwhile.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const doc = JSON.parse(readFileSync(join(rootDir, 'openapi', 'openapi.json'), 'utf8'));
const { default: applyPatches } = await import(
  pathToFileURL(join(rootDir, 'openapi', 'patches.mjs')).href
);
applyPatches(doc);
const known = new Set(
  JSON.parse(readFileSync(join(rootDir, 'openapi', 'known-gaps.json'), 'utf8')).gaps.map(
    (gap) => gap.id,
  ),
);

const schemas = doc.components?.schemas ?? {};
const gaps = new Map();
const warnings = [];
const addGap = (id) => {
  if (!known.has(id)) gaps.set(id, true);
};

const IGNORED_KEYS = new Set(['description', 'title', 'example', 'examples', '$comment']);

// Each component is checked once by name; inline schemas by where they sit.
const visited = new Set();
function check(schema, where) {
  if (schema === undefined || schema === null) return;
  if (schema.$ref) {
    const name = schema.$ref.split('/').pop();
    if (visited.has(name)) return;
    visited.add(name);
    return check(schemas[name], name);
  }
  const keys = Object.keys(schema).filter((key) => !IGNORED_KEYS.has(key));
  if (keys.length === 0) return addGap(`untyped: ${where}`);
  const composed = schema.allOf ?? schema.anyOf ?? schema.oneOf;
  // `{ type: object, required: [...] }` inside allOf only marks fields present (Scramble's whenLoaded).
  const marksRequired = Array.isArray(schema.required) && schema.required.length > 0;
  if (
    schema.type === 'object' &&
    !schema.properties &&
    !schema.additionalProperties &&
    !composed &&
    !marksRequired
  ) {
    addGap(`object without properties: ${where}`);
  }
  if (schema.type === 'array' && (!schema.items || Object.keys(schema.items).length === 0)) {
    addGap(`array of unknown: ${where}`);
  }
  for (const [key, value] of Object.entries(schema.properties ?? {}))
    check(value, `${where}.${key}`);
  if (schema.items) check(schema.items, `${where}[]`);
  if (typeof schema.additionalProperties === 'object') {
    check(schema.additionalProperties, `${where}{}`);
  }
  (composed ?? []).forEach((part, index) => check(part, `${where}<${index}>`));
}

const resolveResponse = (response) =>
  response?.$ref ? doc.components.responses[response.$ref.split('/').pop()] : response;

let operations = 0;
for (const [path, item] of Object.entries(doc.paths ?? {})) {
  for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
    const operation = item[method];
    if (!operation) continue;
    operations++;
    const label = `${method.toUpperCase()} ${path}`;
    if (!operation.operationId) addGap(`no operationId: ${label}`);

    for (const [code, raw] of Object.entries(operation.responses ?? {})) {
      if (!code.startsWith('2')) continue;
      const json = resolveResponse(raw)?.content?.['application/json'];
      if (json === undefined) continue;
      check(json.schema, `${label} ${code}`);
      // Laravel's paginated resources send `meta`; a list without it may be a hidden paginator.
      const body = json.schema?.$ref ? schemas[json.schema.$ref.split('/').pop()] : json.schema;
      if (method === 'get' && body?.properties?.data?.type === 'array' && !body.properties.meta) {
        warnings.push(`list without meta (paginated?): ${label}`);
      }
    }
    const requestBody = operation.requestBody?.content;
    if (requestBody) {
      for (const media of Object.values(requestBody)) check(media.schema, `${label} body`);
    }
  }
}

for (const warning of warnings) console.warn(`warning  ${warning}`);
if (gaps.size > 0) {
  for (const id of gaps.keys()) console.error(`gap      ${id}`);
  console.error(
    `\n${gaps.size} gap(s) in ${operations} operations. Patch them in openapi/patches.mjs, or accept ` +
      'them in openapi/known-gaps.json, and tell the backend developer.',
  );
  process.exitCode = 1;
} else {
  console.log(`OpenAPI document checked: ${operations} operations, no gaps.`);
}
