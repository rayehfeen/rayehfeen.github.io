// What a page needs before it can start: its code and every file that code asks for.
import { readFile } from 'node:fs/promises';
import { posix } from 'node:path';

const PUBLIC = new URL('../public/', import.meta.url);
/** The files a script loads at its start, itself first. What it only loads later, when asked, stays out. */
export async function modulesOf(first, found = new Set()) {
  if (found.has(first)) return [...found];
  found.add(first);
  const code = await readFile(new URL(first, PUBLIC), 'utf8');
  for (const [, to] of code.matchAll(/^(?:import|export)\s[^;]*?from\s*'(\.[^']+)'/gm)) await modulesOf(posix.join(posix.dirname(first), to), found);
  return [...found];
}
export const needs = (modules, lists = [], up = '../') => [...modules.map((m) => `<link rel="modulepreload" href="${up}${m}">`), ...lists.map((l) => `<link rel="preload" href="${up}${l}" as="fetch" crossorigin>`)].join('');
