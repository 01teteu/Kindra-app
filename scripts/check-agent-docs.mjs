// Manual, dependency-free check of repository-local links in agent documentation.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const docsRoot = join(root, 'docs/agent');
const requiredMaps = [
  'landing-public.md', 'auth.md', 'onboarding-profile.md',
  'nutrition.md', 'workouts.md', 'infra-persistence.md',
];

function markdownFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? markdownFiles(path) : entry.name.endsWith('.md') ? [path] : [];
  });
}

const failures = [];
for (const name of requiredMaps) {
  if (!existsSync(join(docsRoot, 'maps', name))) failures.push(`mapa ausente: ${name}`);
}

const documents = [join(root, 'AGENTS.md'), ...markdownFiles(docsRoot)];
for (const document of documents) {
  const content = readFileSync(document, 'utf8');
  for (const match of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = match[1].replace(/^<|>$/g, '').split('#', 1)[0];
    if (!target || /^[a-z][a-z\d+.-]*:/i.test(target) || target.startsWith('//')) continue;
    let local;
    try {
      local = resolve(dirname(document), decodeURIComponent(target));
    } catch {
      failures.push(`${document.slice(root.length + 1)}: caminho malformado ${target}`);
      continue;
    }
    if (!local.startsWith(`${root}/`) || !existsSync(local)) {
      failures.push(`${document.slice(root.length + 1)}: caminho inválido ${target}`);
    }
  }
}

if (failures.length) {
  for (const failure of failures) console.error(failure);
  process.exitCode = 1;
} else {
  console.log(`${documents.length} documentos verificados; ${requiredMaps.length} mapas presentes; links locais válidos.`);
}
