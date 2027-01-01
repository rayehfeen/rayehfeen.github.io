// Writes the website pages, the app's name card and the offline part. Run after changing settings or data: npm run build
import { readFile, writeFile, readdir, mkdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { SETTINGS as KEPT, after } from '../public/js/settings.js';
import { homePage, aboutPage, privacyPage, lostPage, appPolicy } from './site.mjs';
import { ridePages, siteMap } from './ride.mjs';
import { expand } from '../public/js/core/family.js';
import { opening } from '../public/js/ui/opening.js';
import { modulesOf, needs } from './needs.mjs';
import { DRAWN, pictureFile } from './scenes.mjs';

// The daily robot knows the public address before anyone has written it in the settings.
const SETTINGS = { ...KEPT, url: KEPT.url ?? (process.env.SITE_URL || null) };
const at = (p) => new URL(`../public/${p}`, import.meta.url);
const put = async (p, s) => { await mkdir(new URL('./', at(p)), { recursive: true }); await writeFile(at(p), s); };
const { programmes, updated } = JSON.parse(await readFile(at('data/programmes.json'), 'utf8'));
const fresh = JSON.parse(await readFile(at('data/fresh.json'), 'utf8').catch(() => 'null'));
const today = new Date();
const rides = expand(programmes, JSON.parse(await readFile(at('data/families.json'), 'utf8').catch(() => '{}')).families, today);

await Promise.all(DRAWN.map((k) => put(`pics/${k}.svg`, pictureFile(k))));

const asking = await modulesOf('js/start.js');
for (const lang of ['ar', 'en']) {
  const dir = lang === 'ar' ? '' : 'en/';
  await put(`${dir}index.html`, homePage({ lang, settings: SETTINGS, programmes, rides, updated, fresh, today }).replace('</head>', () => `${needs(asking, [], lang === 'ar' ? '' : '../')}</head>`));
  await put(`${dir}about/index.html`, aboutPage({ lang, settings: SETTINGS }));
  await put(`${dir}privacy/index.html`, privacyPage({ lang, settings: SETTINGS }));
}
await put('404.html', lostPage({ settings: SETTINGS }));
// A page for every opportunity. Yesterday's go first, so one we took off the list does not stay online.
const pages = ridePages({ settings: SETTINGS, programmes, rides, today });
for (const old of ['ride', 'en/ride']) await rm(at(`${old}/`), { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
await Promise.all([...pages].map(([path, page]) => put(path, page)));
if (SETTINGS.url) await put('sitemap.xml', siteMap({ settings: SETTINGS, programmes, rides }));
await put('robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n${SETTINGS.url ? `Sitemap: ${SETTINGS.url.replace(/\/$/, '')}/sitemap.xml\n` : ''}`);
await put('manifest.webmanifest', `${JSON.stringify({
  id: './app/', name: `${SETTINGS.name.ar} | ${SETTINGS.name.en}`, short_name: SETTINGS.name.ar, description: SETTINGS.tagline.ar, lang: 'ar', dir: 'rtl',
  start_url: './app/', scope: './', display: 'standalone', background_color: '#0B6E6D', theme_color: '#0B6E6D', categories: ['education'],
  icons: [{ src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'icons/mask-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
}, null, 2)}\n`);

// The app's own page carries the name before its code runs, a bus to look at, and the list of everything it will need:
// the browser then asks for all of it at once, not for one file after the other.
const app = (await readFile(at('app/index.html'), 'utf8'))
  .replace(/<!--need-->.*?<!--\/need-->\n?|(?=<\/head>)/s, `<!--need-->${needs(await modulesOf('js/app.js'), ['data/programmes.json', 'data/families.json'])}<!--/need-->\n`)
  .replace(/<main class="opening">.*?<\/main>|(?=<\/div>\n<div class="toast")/s, () => opening().toString());
// What a message shows when somebody sends the app's own link.
const card = `<meta name="description" content="${SETTINGS.tagline.ar}"><meta property="og:title" content="${after('ar', SETTINGS.tagline.ar)}"><meta property="og:description" content="${SETTINGS.tagline.en}">${SETTINGS.url ? `<meta property="og:image" content="${SETTINGS.url.replace(/\/$/, '')}/icons/share-ar.png"><meta name="twitter:card" content="summary_large_image">` : ''}`;
await put('app/index.html', app.replace(/<!--card-->.*?<!--\/card-->\n?|(?=<!--need-->)/s, () => `<!--card-->${card}<!--/card-->\n`).replace(/<title>.*?<\/title>/, `<title>${SETTINGS.name.ar}</title>`).replace(/(<meta http-equiv="Content-Security-Policy" content=")[^"]*/, (_, tag) => tag + appPolicy(SETTINGS.firebase, SETTINGS.url, SETTINGS.counter)));

const KEEP = ['app', 'css', 'data', 'fonts', 'js', 'pics'];
const files = (await Promise.all(KEEP.map(async (d) => (await readdir(at(d), { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').split('/public/').pop()))))
  .flat().filter((f) => !['js/site.js', 'css/site.css', 'js/ride.js', 'css/ride.css'].includes(f)).concat(['icons/icon.svg', 'icons/icon-192.png', 'manifest.webmanifest']).sort();
const template = await readFile(new URL('./sw.template.js', import.meta.url), 'utf8');
const hash = createHash('sha256').update(template);
for (const f of files) hash.update(f).update(await readFile(at(f)));
const plan = (await readFile(at('js/core/plan.js'), 'utf8')).replace(/^export /gm, '');
await put('sw.js', template.replace('/*VERSION*/', () => hash.digest('hex').slice(0, 12)).replace('/*FILES*/', () => files.map((f) => `'${f.replace(/index\.html$/, '')}'`).join(', ')).replace('/*PLAN*/', () => plan));
console.log(`Built 7 pages, ${pages.size} for the opportunities, and an offline copy of ${files.length} files.`);
