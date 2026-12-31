// Writes public/phone.txt, the list the phone app reads to bring itself up to date: npm run phone-list
// It is made when the site is published and is not kept in the project, because it carries the time it was made.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Raise this together with PHONE in Renewal.java, when the pages cannot work without something new in the phone part. Older apps are then sent to the download. */
export const NEEDS = 1;

/** The website, without the parts only a web server or a browser uses, and without the page of each ride: the app shows those itself. */
const SKIP = /^(_headers|_try|ride\/|en\/ride\/|sitemap\.xml|js\/ride\.js|css\/ride\.css|robots\.txt|404\.html|sw\.js|manifest\.webmanifest|phone\.txt|download|icons\/(share-|mask-|icon-512))/;
export const forPhone = (path) => !SKIP.test(path.replaceAll('\\', '/'));

export async function phoneList(dir, made) {
  const all = (await readdir(dir, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(join(dir, '/').length).replaceAll('\\', '/')).filter(forPhone).sort();
  const lines = await Promise.all(all.map(async (f) => { const data = await readFile(join(dir, f)); return `${createHash('sha256').update(data).digest('hex')} ${data.length} ${f}`; }));
  return `${['station 1', `made ${made}`, `needs ${NEEDS}`, ...lines, `end ${lines.length}`].join('\n')}\n`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dir = fileURLToPath(new URL('../public/', import.meta.url));
  const list = await phoneList(dir, Math.floor(Date.now() / 1000));
  await writeFile(join(dir, 'phone.txt'), list);
  console.log(`The phone's list: ${list.trim().split('\n').pop().slice(4)} files.`);
}
