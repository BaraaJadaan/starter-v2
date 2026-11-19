export default {
  '*.{ts,tsx}': () => 'pnpm typecheck',
  '*.{ts,tsx,js,mjs,cjs}': ['oxlint --fix', 'prettier --write'],
  '*.{json,css,md,yml,yaml,html}': ['prettier --write --ignore-unknown'],
};
