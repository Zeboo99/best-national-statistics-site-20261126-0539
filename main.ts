// DataNusa — hand-in program (Node 22, standard library only).
// It takes the site in app/ and its screenshots in screenshots/ from
// beside this file, copies them into the output directory, and writes
// /output/dossier.json with the vendored make.fun dossier library.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps for this bounty: the dossier text is capped at
// 160 KiB, at most 4 screenshots of at most 256 KiB each, app/ at most
// 993 files and directories and 16 MiB in all.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function copyIntoOutput() {
  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  const shots = join(repoRoot, 'screenshots');
  if (existsSync(shots)) cpSync(shots, join(outDir, 'screenshots'), { recursive: true });
}

copyIntoOutput();
const dossierPath = join(outDir, 'dossier.json');
const dossierBytes = buildDossier(outDir, DOSSIER_CAPS);
writeFileSync(dossierPath, dossierBytes);

// Self-check: the grader runs this program twice and requires identical
// bytes, and the scorer rebuilds the dossier from the same files. Rebuild
// it here from the finished output and refuse to finish if the two builds
// ever disagree, instead of handing in a dossier that cannot reproduce.
const rebuilt = buildDossier(outDir, DOSSIER_CAPS);
if (!Buffer.from(dossierBytes).equals(Buffer.from(rebuilt))) {
  throw new Error('dossier.json is not reproducible: rebuilt bytes differ');
}
console.log(`DataNusa handed in to ${outDir} (dossier.json: ${dossierBytes.length} bytes)`);
