// Redrawing a screen: only what changed may change. What stays the same must stay the very same element.
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { patch } from '../public/js/ui/dom.js';

/** Just enough of a page to try the redraw without a browser. */
class Node {
  constructor(type, name) { this.nodeType = type; this.nodeName = name; this.kids = []; this.parentNode = null; this.map = new Map(); this.data = ''; }
  get id() { return this.map.get('id') ?? ''; }
  get childNodes() { return this.kids; }
  get firstChild() { return this.kids[0] ?? null; }
  get nextSibling() { const all = this.parentNode.kids; return all[all.indexOf(this) + 1] ?? null; }
  get attributes() { return [...this.map].map(([name, value]) => ({ name, value })); }
  getAttribute(n) { return this.map.get(n) ?? null; }
  hasAttribute(n) { return this.map.has(n); }
  setAttribute(n, v) { this.map.set(n, v); }
  removeAttribute(n) { this.map.delete(n); }
  remove() { this.parentNode.kids.splice(this.parentNode.kids.indexOf(this), 1); this.parentNode = null; }
  insertBefore(node, at) { if (node.parentNode) node.remove(); this.kids.splice(at ? this.kids.indexOf(at) : this.kids.length, 0, node); node.parentNode = this; return node; }
  isEqualNode(o) { return String(this) === String(o); }
  toString() { return this.nodeType === 3 ? this.data : `<${this.nodeName}${this.attributes.map(({ name, value }) => ` ${name}="${value}"`).join('')}>${this.kids.join('')}</>`; }
}
const text = (data) => Object.assign(new Node(3, '#text'), { data });
const el = (name, attrs = {}, ...kids) => { const n = new Node(1, name); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); for (const k of kids) n.insertBefore(typeof k === 'string' ? text(k) : k, null); return n; };
const page = (...kids) => el('ROOT', {}, ...kids);
const inside = (n) => n.kids.join('');

describe('redrawing', () => {
  test('ends up exactly as asked', () => {
    const now = page(el('H1', {}, 'one'), el('P', { class: 'a' }, 'x'), el('UL', {}, el('LI', {}, '1'), el('LI', {}, '2')));
    const want = () => page(el('H1', {}, 'two'), el('UL', { class: 'b' }, el('LI', {}, '2'), el('LI', {}, '3'), el('LI', {}, '4')), 'end');
    patch(now, want());
    assert.equal(inside(now), inside(want()));
  });
  test('leaves the boxes that did not change alone, so nothing on them flashes', () => {
    const box = el('LI', { class: 'ride' }, 'Geneva');
    const button = el('BUTTON', { 'data-key': 'snow', 'aria-pressed': 'false' }, 'snow');
    const now = page(button, el('UL', {}, box));
    patch(now, page(el('BUTTON', { 'data-key': 'snow', 'aria-pressed': 'true' }, 'snow'), el('UL', {}, el('LI', { class: 'ride' }, 'Geneva'))));
    assert.equal(now.kids[1].kids[0], box);
    assert.equal(now.kids[0], button, 'the pressed button is still the same button, so it keeps the focus');
    assert.equal(button.getAttribute('aria-pressed'), 'true');
  });
  test('a card that moves up the list is moved, not rebuilt', () => {
    const [a, b, c] = ['a', 'b', 'c'].map((k) => el('LI', { 'data-key': k }, k));
    const now = page(a, b, c);
    patch(now, page(...['c', 'a'].map((k) => el('LI', { 'data-key': k }, `${k}!`))));
    assert.deepEqual(now.kids, [c, a]);
    assert.equal(inside(now), '<LI data-key="c">c!</><LI data-key="a">a!</>');
  });
  test('another screen is a new screen, not the old one bent into shape', () => {
    const old = el('MAIN', { id: 'main', class: 'on-station' }, 'rides');
    const now = page(old);
    patch(now, page(el('MAIN', { id: 'main', class: 'on-check' }, 'papers')));
    assert.notEqual(now.kids[0], old);
    assert.equal(now.kids.length, 1);
  });
  test('a list the student opened stays open, one without a name closes', () => {
    const now = page(el('DETAILS', { 'data-key': 'more', open: '' }, 'x'), el('DETAILS', { open: '' }, 'x'));
    patch(now, page(el('DETAILS', { 'data-key': 'more' }, 'y'), el('DETAILS', {}, 'y')));
    assert.deepEqual(now.kids.map((k) => k.hasAttribute('open')), [true, false]);
  });
  test('one kind of field never turns into another', () => {
    const old = el('INPUT', { type: 'checkbox', name: 'goal' });
    const now = page(old);
    patch(now, page(el('INPUT', { type: 'radio', name: 'level' })));
    assert.notEqual(now.kids[0], old);
  });
});
