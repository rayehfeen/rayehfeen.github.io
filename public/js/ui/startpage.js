// The questions as the app's first screen: the same ticket window in front of the same city.
import { html } from './dom.js';
import { skyline } from './art.js';
import { talk } from './talk.js';
import { SETTINGS } from '../settings.js';

export function startPage(c) {
  const { ask: t } = talk(c.lang, c.her);
  return html`<main id="main" class="startpage" tabindex="-1"><div class="top"><a class="brand" href="../${c.lang === 'ar' ? '' : 'en/'}">${SETTINGS.name[c.lang]}</a><button class="lang" data-do="lang" data-key="lang" lang="${c.lang === 'ar' ? 'en' : 'ar'}">${c.w.other}</button></div>
  <div class="stage"><div class="words"><h1>${c.lang === 'ar' ? 'رايح فين؟' : 'Where to?'}</h1><p class="sub">${t.sub}</p>${!c.card && html`<label class="restore">${t.restore}<input class="sr" type="file" id="copyfile" accept="image/*"></label>`}</div>
  <div class="boothplace" id="booth"></div><div class="rank" id="rank"></div></div>
  <div class="city">${skyline()}</div><div class="road"></div></main>`;
}
