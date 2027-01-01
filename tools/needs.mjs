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
/** The face every Arabic line is written in; the page itself asks for the one on the signs. Without it the first screen is laid out twice. */
const FACES = ['cairo-arabic-wght-normal'];
export const needs = (modules, lists = [], up = '../') => [...FACES.map((f) => `<link rel="preload" href="${up}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`), ...modules.map((m) => `<link rel="modulepreload" href="${up}${m}">`), ...lists.map((l) => `<link rel="preload" href="${up}${l}" as="fetch" crossorigin>`)].join('');
