// The website's first page. It asks before it suggests anything, on the student's own device.
import { count } from './count.js';
import { load, save } from './ui/store.js';
import { draw } from './ui/dom.js';
import { mountAsk, rankView } from './ui/ask.js';
import { saying } from './ui/art.js';
import { cleanDraft, resume } from './core/ask.js';
import { dressWinter, inSeason } from './ui/winter.js';
import { cleanFilters, shown } from './core/browse.js';

const { lang } = document.documentElement;
const app = document.body.dataset.app;
const booth = document.getElementById('booth');
const rank = document.getElementById('rank');
let state = { ...load(), lang };
const keep = (changes) => { state = { ...state, ...changes }; save(state); };
save(state);
count.page();

let programmes = null;
let last = '';
const drawRank = (draft) => {
  const view = rankView({ draft, lang, her: state.her, programmes, today: new Date(), many: 3 });
  if (String(view) === last) return;
  last = String(view);
  draw(rank, view);
};

const back = document.getElementById('again');
if (state.card) back.hidden = false;

const draft = resume(state);
const ask = mountAsk(booth, {
  draft, lang, her: state.her, programmes,
  onDraft(d) { keep({ draft: d }); drawRank(d); },
  onHer(her) { keep({ her }); },
  onAbout(about) { keep({ about }); },
  // Answers from an earlier visit still count: skipping then only means "not now".
  onSkip() { keep({ skipped: true }); location.href = `${app}#/station`; },
  onDone({ card, filters }) { count.did('questions'); keep({ card, filters, draft: null }); location.href = `${app}#/station`; },
});
drawRank(draft);

for (const el of document.querySelectorAll('[data-goal]')) el.addEventListener('click', () => { ask.goal(el.dataset.goal, el.dataset.stand); booth.scrollIntoView({ block: 'center' }); });

// The winter dress, and the button that takes it off.
const note = document.getElementById('toast');
let clear;
const winter = dressWinter({ lang, her: state.her, choice: state.snow, host: () => document.querySelector('.hero'), onTip(words) { note.textContent = words; clearTimeout(clear); clear = setTimeout(() => { note.textContent = ''; }, 9000); } });
const flakes = document.getElementById('snow');
if (inSeason()) {
  flakes.hidden = false;
  flakes.setAttribute('aria-pressed', String(winter.on));
  flakes.addEventListener('click', () => { const on = winter.wear(flakes.getAttribute('aria-pressed') !== 'true'); flakes.setAttribute('aria-pressed', String(on)); keep({ snow: on }); });
}

let turn = 0;
const words = document.getElementById('saying');
document.getElementById('another')?.addEventListener('click', () => { turn += 1; words.textContent = saying(lang, turn); });

// The page is for reading first. The long list, which only counts what is left, comes once everything on the page stands.
await new Promise((go) => { if (document.readyState === 'complete') go(); else addEventListener('load', go, { once: true }); });
try {
  const res = await fetch(new URL('../data/programmes.json', import.meta.url));
  programmes = shown((await res.json()).programmes);
  state.filters = state.filters && cleanFilters(state.filters, programmes);
  ask.update({ programmes });
  drawRank(cleanDraft(state.draft) ?? draft);
} catch (err) { console.warn('No programmes yet:', err); }
