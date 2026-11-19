// Fixes applied to the backend's document before anything is generated from it, so a gap in its
// annotations never reaches the code as `unknown`. Each patch names the gap, and goes when the
// backend fixes it (`pnpm api:check` lists what is still open). Orval calls this as its transformer.

/** @typedef {{ components?: { schemas?: Record<string, any> }, paths?: Record<string, any> }} OpenApiDocument */

/** @type {Array<{ why: string, apply: (doc: OpenApiDocument) => void }>} */
const patches = [
  // Example, for a resource the backend documents as an array of unknown:
  // {
  //   why: 'CandidateDetailResource is untyped (backend item 137)',
  //   apply: (doc) => {
  //     doc.components.schemas.CandidateDetailResource = { $ref: '#/components/schemas/CandidateResource' };
  //   },
  // },
];

/** @param {OpenApiDocument} doc */
export default function applyPatches(doc) {
  for (const patch of patches) patch.apply(doc);
  return doc;
}
