// Makes a copy of the site that can live behind a private claude.ai link: node tools/claude-copy.mjs <empty folder>
// There, a page is opened by its file name, and there is no offline copy, installing or small server.
import { cp, readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const from = fileURLToPath(new URL('../public', import.meta.url));
const to = process.argv[2];
if (!to || (await readdir(to).catch(() => [])).length) throw new Error('Name a new or empty folder');
const SKIP = /^[\\/]?(_headers|_try|sitemap\.xml|(en[\\/])?ride([\\/]|$)|(js|css)[\\/]ride\.|404\.html|robots\.txt|sw\.js|manifest\.webmanifest|icons[\\/](share-|mask-|icon-))/;
await cp(from, to, { recursive: true, filter: (f) => !SKIP.test(f.slice(from.length)) });

async function change(file, pairs) {
  let s = await readFile(join(to, file), 'utf8');
  for (const [a, b] of pairs) {
    const next = s.replaceAll(a, b);
    if (next === s) throw new Error(`${file}: ${a} is not there any more`);
    s = next;
  }
  await writeFile(join(to, file), s);
}
const byName = [/((?:href|data-app)=")((?:\.\.?\/)*(?:[a-z]+\/)*)([?#][^"]*)?"/g, (all, a, dir, rest = '') => (dir ? `${a}${dir.replace(/^\.\//, '')}index.html${rest}"` : all)];
const page = [[/<a [^>]*data-guide[^>]*>.*?<\/a>/g, ''], byName, [/<meta http-equiv="Content-Security-Policy"[^>]*>\n?/g, ''], [/<link rel="manifest"[^>]*>/g, '']];
const about = 'A free Arabic and English station for students. Answer a few questions, then see which scholarships, internships, exchanges, contests and volunteering you can really get, and which papers are missing. For high school, university and graduates. Drawn like an Egyptian microbus station: teal, sign yellow, thick black outlines, and snow you can brush away in winter. Also: opportunity finder, scholarship checklist.';
await change('index.html', [...page, [/<\/title>/g, `</title><meta name="claude:search" content="${about}">`]]);
for (const f of ['en/index.html', 'privacy/index.html', 'en/privacy/index.html', 'app/index.html']) await change(f, f === 'app/index.html' ? [page[2], [/<link rel="manifest"[^>]*>/g, '']] : page);
await change('js/ui/startpage.js', [["? '' : 'en/'}\"", "? '' : 'en/'}index.html\""]]);
await change('js/app.js', [["if ('serviceWorker' in navigator && !phone())", 'if (false)'], ["const homeLink = () => SETTINGS.url || (phone() ? ''", 'const homeLink = () => (true ? \'\''], ['inPhone: Boolean(phone()),', 'inPhone: true,']]);
await change('js/site.js', [["if ('serviceWorker' in navigator && !inPhone)", 'if (false)']]);
console.log(`${(await readdir(to, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).length} files`);
