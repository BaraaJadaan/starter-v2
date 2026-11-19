import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Proves the boundaries rule still runs under Oxlint's JS plugin bridge (ADR 0014): a planted
// cross-feature import must be reported, or the lint is silently letting violations through.
const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const sourceFeature = join(rootDir, 'apps', 'admin', 'src', 'features', 'other-feature');
const targetFeature = join(rootDir, 'apps', 'admin', 'src', 'features', 'items');
const sourceFile = join(sourceFeature, '__boundary-selftest__.ts');
const targetFile = join(targetFeature, '__boundary-selftest-target.ts');

const SOURCE = [
  "import { target } from '../items/__boundary-selftest-target';",
  '',
  'export const value = target;',
  '',
].join('\n');

mkdirSync(sourceFeature, { recursive: true });
mkdirSync(targetFeature, { recursive: true });
writeFileSync(targetFile, 'export const target = 1;\n');
writeFileSync(sourceFile, SOURCE);

try {
  const oxlint = join(rootDir, 'node_modules', 'oxlint', 'bin', 'oxlint');
  const run = spawnSync(process.execPath, [oxlint, '--format', 'json', sourceFile], {
    cwd: rootDir,
    encoding: 'utf8',
  });
  if (run.error) throw run.error;
  const report = JSON.parse(run.stdout);
  const messages = report.diagnostics ?? [];
  const violation = messages.find((message) => message.code?.includes('boundaries'));

  if (!violation) {
    console.error('BOUNDARY SELFTEST FAILED: a cross-feature import was not reported.');
    console.error(
      'Messages seen:',
      messages.map((message) => `${message.code}: ${message.message}`).join('; ') || '(none)',
    );
    if (run.stderr) console.error(run.stderr);
    process.exitCode = 1;
  } else {
    console.log('Boundary selftest passed: cross-feature import was reported.');
    console.log(`  ${violation.message}`);
  }
} finally {
  rmSync(sourceFile, { force: true });
  rmSync(targetFile, { force: true });
}
