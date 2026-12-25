// Snow. It lies on the ground and on top of the boxes, and a hand brushes it off. It never takes a click.
// Nothing here runs while nothing changes: the browser itself moves the flakes, and each heap is a small picture of its own,
// painted again only when snow lands on it. The heaps lie on the page, not on the screen, so they scroll with their boxes.
import { makePile, land, settle, brush, dust, course } from '../core/winter.js';

// What can hold snow, and where: `inset` is how far the flat part starts from each side, `lift` how far down its top sits.
const LEDGES = [['.booth'], ['.stub3'], ['.scam'], ['.phone', { inset: 0.14 }], ['.busfront', { inset: 0.25, lift: 0.034, max: 0.5 }],
  ['.finder'], ['.pickcard'], ['.ride'], ['.idcard'], ['.bagbox'], ['.arrlist'], ['.further .way'], ['.col'], ['.roadline'], ['.answer'], ['.question'], ['.cardbox'], ['.busback', { inset: 0.2, lift: 0.036 }], ['.gate2 .post', { max: 0.6 }]];
const REACH = 30;
const PAD = 4;
const INK = { day: ['#000', 2.5, '#fff'], night: ['#8478D1', 2, '#F4F1FF'] };
const make = (tag, className) => { const el = Object.assign(document.createElement(tag), { className }); el.setAttribute('aria-hidden', 'true'); return el; };

export function startSnow() {
  const sky = make('div', 'snowsky');
  const lying = make('div', 'snowlie');
  document.body.append(lying, sky);
  const heaps = new Map(); // key → { pile, paper, x, y, width, fixed, moving }
  let off = false; let w = 0; let floor = 0; let dirty = new Set(); let frame = 0; let puffs = 0; let hand = null;
  const thin = () => w < 1024;
  const night = () => document.documentElement.dataset.sky === 'night';

  /** Paints one heap. */
  function paint(heap) {
    const { pile, paper, width, round } = heap;
    const { h: tall, step } = pile;
    const [line, thick, snow] = INK[night() ? 'night' : 'day'];
    const dots = Math.min(devicePixelRatio || 1, 2);
    const high = pile.max + PAD * 2;
    const wide = Math.round((width + PAD * 2) * dots); const deep = Math.round(high * dots);
    if (paper.width !== wide || paper.height !== deep) { paper.width = wide; paper.height = deep; paper.style.width = `${width + PAD * 2}px`; paper.style.height = `${high}px`; }
    const ink = paper.getContext('2d');
    ink.setTransform(dots, 0, 0, dots, PAD * dots, (high - PAD) * dots);
    ink.clearRect(-PAD, -high, width + PAD * 2, high + PAD);
    const last = tall.length - 1;
    const at = (i) => [Math.min(i * step, width), -tall[i] * (round ? Math.min(1, (Math.min(i, last - i) + 0.4) / 3) : 1)];
    let [px, py] = at(0);
    ink.beginPath(); ink.moveTo(0, 0); ink.lineTo(px, py);
    for (let i = 1; i <= last; i++) { const [x, y] = at(i); ink.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); [px, py] = [x, y]; }
    ink.lineTo(px, py); ink.lineTo(px, 0); ink.closePath();
    ink.fillStyle = snow; ink.fill();
    ink.strokeStyle = line; ink.lineWidth = thin() ? thick * 0.8 : thick; ink.lineJoin = 'round'; ink.stroke();
  }
  /** One frame of work, and another only while something still slides. */
  function work() {
    frame = 0;
    if (hand) { wipe(hand); hand = null; }
    for (const heap of dirty) {
      const before = heap.pile.h.slice();
      for (let i = 0; i < 4; i++) settle(heap.pile);
      paint(heap);
      if (!heap.pile.h.some((v, i) => Math.abs(v - before[i]) > 0.08)) dirty.delete(heap);
    }
    if (dirty.size) wake();
  }
  const wake = () => { if (!frame && !off) frame = requestAnimationFrame(work); };
  const change = (heap) => { dirty.add(heap); wake(); };

  function heapAt(key, x, y, width, max, first, { fixed = false } = {}) {
    let heap = heaps.get(key);
    const fresh = !heap || Math.abs(heap.width - width) > 8;
    if (!heap) { heap = { key, paper: make('canvas', 'heap'), fixed, round: !fixed }; heaps.set(key, heap); }
    if (fresh) { heap.pile = makePile(width, max); dust(heap.pile, first); heap.width = width; paint(heap); }
    if (!heap.paper.isConnected) (fixed ? sky : lying).append(heap.paper);
    if (heap.x !== x || heap.y !== y) { heap.x = x; heap.y = y; heap.paper.style.transform = `translate(${x - PAD}px,${y - heap.pile.max - PAD}px)`; }
    return heap;
  }
  /** Finds every edge. An edge is known by its place in line, because the page may put another box there. */
  function look() {
    if (off || document.hidden) return;
    w = document.documentElement.clientWidth;
    const bar = document.querySelector('.nav');
    floor = bar && getComputedStyle(bar).position === 'fixed' ? bar.getBoundingClientRect().top : innerHeight;
    // A box that is still sliding in gets its snow when it stands still.
    const sliding = document.getAnimations().filter((a) => a.playState === 'running' && a.effect?.target && !sky.contains(a.effect.target) && a.effect.getComputedTiming().endTime < 5000).map((a) => a.effect.target);
    const seen = new Set(['ground']);
    let later = false;
    for (const [css, how = {}] of LEDGES) {
      [...document.querySelectorAll(css)].slice(0, 12).forEach((el, n) => {
        const key = `${css}/${n}`;
        if (el.closest('.unseen')) return;
        const box = el.getBoundingClientRect();
        if (box.width < 60 && !how.max || !box.width) return;
        if (sliding.some((s) => s.contains(el))) { later = true; return; }
        seen.add(key);
        const inset = (how.inset ?? 0) * box.width;
        // A card under the mouse stands a little higher. Its snow waits for it below.
        const raised = el.matches(':hover') ? new DOMMatrixReadOnly(getComputedStyle(el).transform).m42 : 0;
        heapAt(key, Math.round(box.left + scrollX + inset), Math.round(box.top - raised + scrollY + (how.lift ?? 0) * box.height) + 1, Math.round(box.width - inset * 2), (thin() ? 13 : 17) * (how.max ?? 1), thin() ? 7 : 6);
      });
    }
    heapAt('ground', 0, floor, w, thin() ? 16 : 38, thin() ? 6 : 13, { fixed: true });
    for (const [key, heap] of heaps) if (!seen.has(key)) { heap.paper.remove(); dirty.delete(heap); }
    if (later) soon(250);
  }
  let looking = 0;
  const soon = (ms = 0) => { clearTimeout(looking); looking = ms ? setTimeout(look, ms) : (cancelAnimationFrame(looks), looks = requestAnimationFrame(look), 0); };
  let looks = 0;
  /** Every heap that is on the page now, where it is on the screen now. */
  const onScreen = () => [...heaps.values()].filter((heap) => heap.paper.isConnected).map((heap) => ({ heap, x: heap.x - (heap.fixed ? 0 : scrollX), y: heap.y - (heap.fixed ? 0 : scrollY), width: heap.width })).filter((l) => l.y > 6 && l.y <= floor);

  /** Lets one flake fall to the first edge under it. The browser moves it by itself until it lands. */
  function fall(el, x = Math.random() * w, at = -12) {
    if (off) return;
    const r = 1.6 + Math.random() * 2.6;
    const { from, to, y } = course(onScreen(), x, at, floor);
    const steps = Math.max(2, Math.round((y - from) / 70));
    const turn = Math.random() * 6;
    const frames = Array.from({ length: steps + 1 }, (_, i) => ({ transform: `translate(${(x + Math.sin(turn + i * 0.9) * 11 * (1 - i / steps)).toFixed(1)}px,${(from + ((y - from) * i) / steps).toFixed(1)}px) scale(${(r / 4).toFixed(2)})` }));
    el.animate(frames, { duration: ((y - from) / (26 + Math.random() * 38)) * 1000, fill: 'forwards' }).onfinish = () => {
      if (off) return;
      // The page was scrolled meanwhile: there is nothing here any more, so it falls on.
      const still = to && onScreen().find((l) => l.heap === to.heap && Math.abs(l.y - to.y) < 14);
      if (to && !still) { fall(el, x, y); return; }
      if (still) { land(to.heap.pile, x - still.x, r * 3.2); change(to.heap); }
      fall(el);
    };
  }
  function flurry() {
    const many = Math.round(Math.max(12, Math.min(36, (w * innerHeight) / 30000)));
    const now = sky.querySelectorAll('.flake');
    for (let i = many; i < now.length; i++) { for (const a of now[i].getAnimations()) a.cancel(); now[i].remove(); }
    for (let i = now.length; i < many; i++) { const el = make('i', 'flake'); sky.append(el); fall(el, Math.random() * w, Math.random() * floor); }
  }
  function puff(x, y, push) {
    if (puffs > (thin() ? 14 : 30)) return;
    puffs += 1;
    const el = make('i', 'flake'); sky.append(el);
    const dx = (Math.random() - 0.5) * 110 + push * 2; const up = 12 + Math.random() * 40; const size = (0.45 + Math.random() * 0.85).toFixed(2);
    const spot = (px, py) => `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) scale(${size})`;
    el.animate([{ transform: spot(x, y), easing: 'ease-out' }, { transform: spot(x + dx * 0.5, y - up), easing: 'ease-in' }, { transform: spot(x + dx, y + 70), opacity: 0 }], { duration: 700 + Math.random() * 300 }).onfinish = () => { el.remove(); puffs -= 1; };
  }
  function wipe({ x, y, push }) {
    for (const { heap, x: left, y: base, width } of onScreen()) {
      const { pile } = heap;
      const top = base - (pile.h[Math.max(0, Math.min(pile.h.length - 1, Math.round((x - left) / pile.step)))] ?? 0);
      if (x < left - 12 || x > left + width + 12 || y < top - 16 || y > base + 14) continue;
      const flew = brush(pile, x - left, REACH);
      if (flew < 0.5) continue;
      for (let n = 0; n < Math.min(9, flew / 7); n++) puff(x + (Math.random() - 0.5) * REACH, top + Math.random() * 6, push);
      change(heap);
    }
  }

  let was = 0;
  const move = (e) => { const p = e.touches?.[0] ?? e; hand = { x: p.clientX, y: p.clientY, push: Math.max(-30, Math.min(30, p.clientX - was)) }; was = p.clientX; wake(); };
  const resize = () => { look(); flurry(); };
  const quiet = { passive: true };
  // A redraw, an opened list, a box that arrives: the page tells us, and the heaps are in place before it is painted.
  const watch = new MutationObserver((all) => { if (all.some(({ target }) => !sky.contains(target) && !lying.contains(target))) soon(); });
  const colours = new MutationObserver(() => { for (const heap of heaps.values()) if (heap.paper.isConnected) paint(heap); });
  // Words arrive, pictures load, and some boxes follow the screen: a rare second look catches what nobody announced.
  const again = setInterval(look, 1500);
  watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'open', 'hidden'] });
  colours.observe(document.documentElement, { attributes: true, attributeFilter: ['data-sky'] });
  addEventListener('resize', resize);
  addEventListener('pointermove', move, quiet);
  addEventListener('touchmove', move, quiet);
  document.addEventListener('visibilitychange', look);
  resize();
  return {
    /** For checks: how high the snow lies on every edge now. */
    heights: () => Object.fromEntries([...heaps].map(([k, { pile }]) => [k, Math.round(Math.max(...pile.h) * 10) / 10])),
    stop() {
      off = true; cancelAnimationFrame(frame); cancelAnimationFrame(looks); clearTimeout(looking); clearInterval(again);
      watch.disconnect(); colours.disconnect(); sky.remove(); lying.remove();
      removeEventListener('resize', resize); removeEventListener('pointermove', move); removeEventListener('touchmove', move);
      document.removeEventListener('visibilitychange', look);
    },
  };
}
