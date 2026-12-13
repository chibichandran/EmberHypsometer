import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as esbuild from 'esbuild';

const arg = process.argv.find((a) => a.startsWith('--suite='));
const requestedSuite = arg ? arg.split('=')[1] : 'all';

const ALL_SUITES = [
  { group: 'unit', entry: 'tests/unit/scientific.unit.ts', out: 'eh-unit-scientific.mjs' },
  { group: 'unit', entry: 'tests/unit/mechanical.unit.ts', out: 'eh-unit-mechanical.mjs' },
  { group: 'unit', entry: 'tests/unit/persistence.unit.ts', out: 'eh-unit-persistence.mjs' },
  { group: 'integration', entry: 'tests/integration/campaign.integration.ts', out: 'eh-integration-campaign.mjs' },
  { group: 'regression', entry: 'tests/phase17.verify.ts', out: 'ember-hypsometer-phase17-verify.mjs' },
  { group: 'regression', entry: 'tests/phase18.verify.ts', out: 'ember-hypsometer-phase18-verify.mjs' },
];

const selectedSuites =
  requestedSuite === 'all'
    ? ALL_SUITES
    : ALL_SUITES.filter((s) => s.group === requestedSuite);

if (selectedSuites.length === 0) {
  console.error(`Unknown test suite: ${requestedSuite}`);
  process.exit(1);
}

const startedAtMs = Date.now();
for (const suite of selectedSuites) {
  const tempOut = path.join(os.tmpdir(), suite.out);
  await esbuild.build({
    entryPoints: [path.resolve(process.cwd(), suite.entry)],
    bundle: true,
    platform: 'node',
    format: 'esm',
    loader: { '.jpg': 'empty' },
    outfile: tempOut,
  });

  try {
    execFileSync(process.execPath, [tempOut], { stdio: 'inherit' });
  } finally {
    if (fs.existsSync(tempOut)) {
      fs.unlinkSync(tempOut);
    }
  }
}

const elapsedMs = Date.now() - startedAtMs;
console.log(`ALL_${requestedSuite.toUpperCase()}_SUITES_PASSED (${selectedSuites.length} suites in ${elapsedMs}ms)`);
