import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const README = new URL('../README.md', import.meta.url);

// Replaces what’s between “<!-- Name: … -->” and “<!-- /Name -->”
export function replaceSection(readme, name, note, content) {
  const start = readme.indexOf(`<!-- ${name}: `);
  const end = readme.indexOf(`<!-- /${name} -->`);
  if (start < 0 || end < start) throw new Error(`README is missing the markers for “${name}”`);
  return `${readme.slice(0, start)}<!-- ${name}: ${note} -->\n\n${content}\n\n${readme.slice(end)}`;
}

export const isRun = (url) => process.argv[1] === fileURLToPath(url);

export const writeReadme = (update) => writeFileSync(README, update(readFileSync(README, 'utf8')));