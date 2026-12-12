import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as esbuild from 'esbuild';

const suites = [
  { entry: 'tests/phase17.verify.ts', out: 'ember-hypsometer-phase17-verify.mjs' },
  { entry: 'tests/phase18.verify.ts', out: 'ember-hypsometer-phase18-verify.mjs' },
];

for (const suite of suites) {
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
