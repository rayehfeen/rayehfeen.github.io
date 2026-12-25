// One hidden browser that turns pages into pictures. Needs Edge or Chrome on this computer (set BROWSER to its path if it is somewhere else).
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const HERE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'];
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

export async function openBrowser() {
  const dir = await mkdtemp(join(tmpdir(), 'brand-'));
  const kid = spawn(process.env.BROWSER ?? HERE.find(existsSync), ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--force-color-profile=srgb', '--remote-debugging-port=0', `--user-data-dir=${join(dir, 'profile')}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  // The browser picks a free door by itself and writes its number down, so two of them never share one.
  const door = () => readFile(join(dir, 'profile', 'DevToolsActivePort'), 'utf8').then((x) => x.split('\n')[0]);
  let tab;
  for (let i = 0; i < 60 && !tab; i++) { await pause(200); tab = await door().then((port) => fetch(`http://127.0.0.1:${port}/json`)).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null); }
  if (!tab) throw new Error('The browser did not start.');
  const line = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok) => { line.onopen = ok; });
  let n = 0;
  const asked = new Map();
  line.onmessage = ({ data }) => { const m = JSON.parse(data); const a = asked.get(m.id); if (!a) return; asked.delete(m.id); if (m.error) a.no(new Error(m.error.message)); else a.ok(m.result); };
  const send = (method, params = {}) => new Promise((ok, no) => { asked.set(++n, { ok, no }); line.send(JSON.stringify({ id: n, method, params })); });
  const run = async (code) => { const r = await send('Runtime.evaluate', { expression: code, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text); return r.result.value; };
  await send('Page.enable');
  let count = 0;
  return {
    send, run,
    /** Opens a page at a size and waits for its letters. */
    async show(html, w, h, clear = false) {
      const file = join(dir, `${++count}.html`);
      await writeFile(file, html);
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await send('Emulation.setDefaultBackgroundColorOverride', clear ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
      await send('Page.navigate', { url: pathToFileURL(file).href });
      for (let i = 0; i < 80; i++) { await pause(40); if (await run(`location.href.endsWith('/${count}.html') && document.readyState === 'complete'`).catch(() => false)) break; }
      await run('document.fonts.ready.then(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(1)))))');
    },
    async shot(format = 'png', quality) { return Buffer.from((await send('Page.captureScreenshot', { format, ...(quality && { quality }) })).data, 'base64'); },
    async pdf(w, h) { return Buffer.from((await send('Page.printToPDF', { printBackground: true, paperWidth: w / 96, paperHeight: h / 96, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 })).data, 'base64'); },
    async close() { await send('Browser.close').catch(() => {}); await pause(500); kid.kill(); await rm(dir, { recursive: true, force: true, maxRetries: 6, retryDelay: 400 }).catch(() => {}); },
  };
}
