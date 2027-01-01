// Packs the station into an Android file: npm run android
// Needs a JDK, one Android platform and its build tools, unpacked in ../android-tools (or ANDROID_TOOLS). The signing key stays there too.
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETTINGS } from '../public/js/settings.js';
import { daysLeft, dueReminders, safeDay } from '../public/js/core/plan.js';
import { namesIn, notInside } from './apk.mjs';
import { forPhone, phoneList } from './phone-list.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const tools = process.env.ANDROID_TOOLS ?? join(root, '..', 'android-tools');
const only = async (dir) => join(tools, dir, (await readdir(join(tools, dir)))[0]);
const [jdk, platform, bt] = await Promise.all(['jdk', 'platform', 'build-tools'].map(only));
const jar = join(platform, 'android.jar');
const work = join(root, 'android', 'build');
const run = (tool, args, input) => execFileSync(tool, args, { input, encoding: 'utf8', stdio: ['pipe', 'pipe', 'inherit'] });
const java = (...args) => run(join(jdk, 'bin', 'java.exe'), args);
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const must = (ok, why) => { if (!ok) throw new Error(why); };

await rm(work, { recursive: true, force: true });
await Promise.all(['assets', 'res/values', 'res/values-en', 'gen', 'classes', 'check', 'dex'].map((d) => mkdir(join(work, d), { recursive: true })));

// The website, without the parts only a web server or a browser uses.
const from = join(root, 'public');
await cp(from, join(work, 'assets', 'www'), { recursive: true, filter: (f) => forPhone(f.slice(from.length + 1)) });

// Once the site has an address, the app may read today's lists there, and nothing else anywhere.
const site = SETTINGS.url?.replace(/\/$/, '') ?? '';
must(!site || site.startsWith('https://'), 'The site address must start with https://');
if (site) {
  const page = await readFile(join(work, 'assets', 'www', 'app', 'index.html'), 'utf8');
  must(page.includes(`connect-src 'self' ${new URL(site).origin}`), 'The app page may not read the site. Run npm run build first');
}
// What is packed, file by file, so the app downloads only what changed since.
await writeFile(join(work, 'assets', 'phone.txt'), await phoneList(join(work, 'assets', 'www'), Math.floor(Date.now() / 1000)));

const say = {
  ar: ['مواعيد التقديم', 'مفيش تطبيق على الموبايل يفتح ده', 'اتحفظت', 'ما اتحفظتش. جرّب تاني', 'النسخة دي ناقصة. نزّل التطبيق تاني من الموقع.'],
  en: ['Deadlines', 'No app on this phone opens this', 'Saved', 'Not saved. Try again', 'This copy is incomplete. Download the app again from the website.'],
};
for (const [lang, dir] of [['ar', 'values'], ['en', 'values-en']]) {
  const [deadlines, noApp, saved, notSaved, broken] = say[lang];
  const lines = Object.entries({ name: SETTINGS.name[lang], deadlines, no_app: noApp, saved, not_saved: notSaved, broken, site }).map(([k, v]) => `  <string name="${k}">${v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, "\\'")}</string>`);
  await writeFile(join(work, 'res', dir, 'strings.xml'), `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n${lines.join('\n')}\n</resources>\n`);
}

const { version } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
// The project's history starts again after its first 45 changes. A phone only accepts a number higher than the one it has.
const build = 45 + Number(git('rev-list', '--count', 'HEAD'));
const aapt2 = join(bt, 'aapt2.exe');
run(aapt2, ['compile', '--dir', join(root, 'android', 'res'), '-o', join(work, 'res1.zip')]);
run(aapt2, ['compile', '--dir', join(work, 'res'), '-o', join(work, 'res2.zip')]);
const apk = join(work, 'raw.apk');
run(aapt2, ['link', '-o', apk, '-I', jar, '--manifest', join(root, 'android', 'AndroidManifest.xml'), '--java', join(work, 'gen'),
  '--min-sdk-version', '26', '--target-sdk-version', '36', '--version-code', String(build), '--version-name', `${version}.${build}`, join(work, 'res1.zip'), join(work, 'res2.zip')]);

const src = join(root, 'android', 'java', 'app', 'mawqaf', 'station');
const sources = (await readdir(src)).map((f) => join(src, f));
const javac = join(jdk, 'bin', 'javac.exe');
run(javac, ['-Xlint:all,-options,-classfile,-serial,-processing', '-Werror', '-encoding', 'UTF-8', '-source', '8', '-target', '8', '-bootclasspath', `${jar};${join(bt, 'core-lambda-stubs.jar')}`, '-d', join(work, 'classes'), join(work, 'gen', 'app', 'mawqaf', 'station', 'R.java'), ...sources]);

// The phone's reminder rule must be the page's reminder rule. Both answer the same questions here.
run(javac, ['-encoding', 'UTF-8', '-d', join(work, 'check'), join(src, 'Due.java'), join(src, 'Served.java'), join(root, 'android', 'test', 'Check.java')]);
const ask = (lines) => run(join(jdk, 'bin', 'java.exe'), ['-cp', join(work, 'check'), 'app.mawqaf.station.Check'], `${lines.map((l) => l.join('\t')).join('\n')}\n`).trim().split(/\r?\n/);
const now = Date.UTC(2026, 11, 25, 7);
const spots = Array.from({ length: 900 }, (_, i) => now - 2 * 86400e3 + i * 1700e3 + (i % 7));
ask(spots.map((at) => ['due', at, Date.parse(safeDay(new Date(at).toISOString())) / 864e5, now])).forEach((line, i) => {
  const [due] = dueReminders([{ id: 'x', at: new Date(spots[i]).toISOString() }], [], new Date(now));
  must(line === `${due ? due.key.slice(2) : 0} ${daysLeft(new Date(spots[i]).toISOString(), new Date(now))}`.replace(' -0', ' 0'), `reminders differ at ${new Date(spots[i]).toISOString()}: phone ${line}`);
});
const rules = [
  [['file', '/app/'], 'www/app/index.html'], [['file', '/'], 'www/index.html'], [['file', '/js/app.js'], 'www/js/app.js'], [['file', '/../secret'], 'null'], [['file', '/a\\b'], 'null'],
  [['type', 'www/vendor/pdf.worker.min.mjs'], 'text/javascript true'], [['type', 'www/fonts/a.woff2'], 'font/woff2 false'], [['type', 'www/data/programmes.json'], 'application/json true'],
  [['list', 'https://a.org/m', 'https://a.org/m/data/fresh.json'], 'true'], [['list', 'https://a.org/m', 'https://a.org/m/data/../x.json'], 'false'], [['list', 'https://a.org/m', 'https://a.org.evil.com/m/data/fresh.json'], 'false'], [['list', '', '/data/fresh.json'], 'false'],
  [['name', '../../x.ics'], 'x.ics'], [['name', ''], 'file'], [['id', 'cern-summer'], 'true'], [['id', "x');alert(1)//"], 'false'], [['awake', 3], 'false'], [['awake', 9], 'true'], [['awake', 21], 'false'],
];
ask(rules.map(([q]) => q)).forEach((a, i) => must(a === rules[i][1], `${rules[i][0].join(' ')}: ${a}, not ${rules[i][1]}`));

// The self-update is tried here with a made-up site: a cut list, a changed file, a copy that does not open.
run(javac, ['-encoding', 'UTF-8', '-nowarn', '-XDignore.symbol.file', '-d', join(work, 'check'), join(src, 'Renewal.java'), join(root, 'android', 'test', 'RenewalCheck.java')]);
console.log(java('-cp', join(work, 'check'), 'app.mawqaf.station.RenewalCheck').trim());

const classes = (await readdir(join(work, 'classes'), { recursive: true })).filter((f) => f.endsWith('.class')).map((f) => join(work, 'classes', f));
java('-cp', join(bt, 'lib', 'd8.jar'), 'com.android.tools.r8.D8', '--release', '--min-api', '26', '--lib', jar, '--output', join(work, 'dex'), ...classes);
// The pages go in with the JDK's packer: on Windows, Google's writes their names with \\ and then no phone can open them.
run(join(jdk, 'bin', 'jar.exe'), ['-uMf', apk, '-C', join(work, 'dex'), 'classes.dex', '-C', work, 'assets']);
const aligned = join(work, 'aligned.apk');
run(join(bt, 'zipalign.exe'), ['-f', '-P', '16', '4', apk, aligned]);

// One key for ever: a phone only accepts an update signed with the key of the app it already has.
const key = join(tools, 'key', 'station.p12');
const word = join(tools, 'key', 'password.txt');
if (!existsSync(key)) {
  await mkdir(join(tools, 'key'), { recursive: true });
  await writeFile(word, randomBytes(24).toString('hex'), { flag: 'wx' });
  run(join(jdk, 'bin', 'keytool.exe'), ['-genkeypair', '-keystore', key, '-storetype', 'PKCS12', '-storepass:file', word, '-alias', 'station', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '12000', '-dname', 'CN=station']);
}
const out = join(root, 'android', `${SETTINGS.file}.apk`);
const signer = join(bt, 'lib', 'apksigner.jar');
java('-jar', signer, 'sign', '--ks', key, '--ks-key-alias', 'station', '--ks-pass', `file:${word}`, '--out', out, aligned);
java('-jar', signer, 'verify', '--min-sdk-version', '26', '-Werr', out);
run(join(bt, 'zipalign.exe'), ['-c', '-P', '16', '4', out]);

// The last word belongs to the finished file: every page must be in it under the name the phone asks for.
const packed = join(work, 'assets', 'www');
const files = (await readdir(packed, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(packed.length + 1));
const lost = notInside(namesIn(await readFile(out)), files);
if (lost.length) { await rm(out); must(false, `The phone would not find ${lost.length} of ${files.length} files, starting with ${lost[0]}`); }
if (SETTINGS.androidFile) { await mkdir(join(from, SETTINGS.androidFile, '..'), { recursive: true }); await cp(out, join(from, SETTINGS.androidFile)); }
console.log(`${out}\n${files.length} files inside\nVersion ${version}.${build}, ${(await stat(out)).size / 1e6} MB`);
