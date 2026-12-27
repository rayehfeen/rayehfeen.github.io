// What stands on the screen until the lists arrive. The page itself carries the same bus, so it is there before any code runs.
import { html } from './dom.js';
import { busFront } from './art.js';

export const opening = (words = '') => html`<main class="opening"><div class="openbus">${busFront({ sign: '؟', paint: 0 })}</div><p role="status">${words}</p></main>`;
