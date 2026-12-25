// A newer copy of the station is here. In the browser the service worker brings it, in the phone app the phone does (Renewal.java).

/** Someone who has not touched the page yet gets the newer copy at once. Anyone else is asked, once. */
export function watchCopy({ worker, page, tell, reload }) {
  if (!worker.controller) return; // the first visit: nothing older was shown
  let touched = false; let over = false;
  for (const k of ['pointerdown', 'keydown']) page.addEventListener(k, () => { touched = true; }, { once: true, capture: true });
  worker.addEventListener('controllerchange', () => { if (over) return; over = true; if (touched) tell(reload); else reload(); });
}

/** Tells the phone the page opened, and offers the copy it downloaded. An app from before this has none of these. */
export function watchPhone({ phone, tell }) {
  if (!phone?.started) return;
  phone.started();
  const say = (state) => { if (state === 'new' || state === 'old') tell(state, () => phone.renew()); };
  globalThis.stationRenewed = say;
  say(phone.renewed());
}
