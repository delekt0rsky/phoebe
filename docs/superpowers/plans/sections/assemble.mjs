// Assembles docs/superpowers/plans/2026-06-10-phoebe-v0.5.md from the section files.
// Usage: node docs/superpowers/plans/sections/assemble.mjs
// Edit the section files, never the assembled plan.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, '..', '2026-06-10-phoebe-v0.5.md');

const SECTIONS = [
  'A-scaffold.md',
  'B-engine.md',
  'C-content.md',
  'D-shell.md',
  'E-card-loop.md',
  'F-mascot.md',
  'G-screens.md',
  'H-devpanel-hardening.md',
  'I-integration.md',
];

/** Strip any pre-heading comment lines (e.g. A-scaffold's "# (section file …)"). */
function body(file) {
  const text = readFileSync(join(here, file), 'utf8');
  const idx = text.indexOf('## Phase');
  if (idx === -1) throw new Error(`${file}: no "## Phase" heading found`);
  return text.slice(idx).trimEnd();
}

const header = readFileSync(join(here, '_header.md'), 'utf8').trimEnd();
const assembled = [header, ...SECTIONS.map(body)].join('\n\n---\n\n') + '\n';
writeFileSync(out, assembled);
console.log(`assembled ${out} from ${SECTIONS.length} sections (${assembled.length} chars)`);
