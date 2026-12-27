// The station's own drawings: the city behind it, the microbuses and what is written on their backs.
import { html } from './dom.js';

const raw = (s) => html([s]);
const PAINT = [['#FFD23F', '#D62718'], ['#FFFFFF', '#0B6E6D'], ['#D62718', '#FFD23F'], ['#FFFFFF', '#D62718']];

/** A long name takes two lines on the sign, broken at the space nearest its middle, so no letter is cut off. */
export function signLines(sign) {
  const spaces = [...sign.matchAll(/ /g)].map((m) => m.index);
  if (sign.length <= 14 || !spaces.length) return [sign];
  const cut = spaces.reduce((a, b) => (Math.abs(b - sign.length / 2) < Math.abs(a - sign.length / 2) ? b : a));
  return [sign.slice(0, cut), sign.slice(cut + 1)];
}
/** A microbus from the front: the sign says where, the plate says until when. */
export function busFront({ sign, plate = '', lang = 'ar', paint = 0 }) {
  const [body, stripe] = PAINT[paint % 4];
  const lines = signLines(sign);
  const long = Math.max(...lines.map((l) => l.length));
  const size = lines.length > 1 ? Math.min(24, Math.floor(330 / long)) : long > 12 ? 24 : long > 8 ? 32 : 42;
  const base = lang === 'ar' ? 61 : 60;
  return html`<svg class="busfront" aria-hidden="true" viewBox="0 0 260 292"><rect x="36" y="252" width="40" height="38" rx="7"/><rect x="184" y="252" width="40" height="38" rx="7"/><rect x="0" y="86" width="22" height="50" rx="7"/><rect x="238" y="86" width="22" height="50" rx="7"/><path d="M18 246V66Q18 10 74 10H186Q242 10 242 66V246Q242 262 226 262H34Q18 262 18 246Z" fill="${body}" stroke="#000" stroke-width="5"/><rect x="46" y="22" width="168" height="52" rx="6"/><text class="flap" x="130" y="${lines.length > 1 ? base - 17 : base}" text-anchor="middle" font-family="Rakkas" font-size="${size}" fill="#FFD23F">${lines.length > 1 ? lines.map((l, i) => html`<tspan x="130" dy="${i ? 21 : 0}">${l}</tspan>`) : sign}</text><path d="M44 84H216L226 158H34Z" fill="#CBEDEB" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="M74 88H108L90 154H50Z" fill="#fff"/><path d="M92 156 124 122M160 156 192 122" stroke="#000" stroke-width="5" stroke-linecap="round"/><path d="M130 86v14" stroke="#000" stroke-width="2"/><circle cx="123" cy="106" r="7" fill="#0B6E6D"/><circle cx="137" cy="106" r="7" fill="#D62718"/><path d="M123 113v13M137 113v16" stroke="#000" stroke-width="2"/><rect x="20" y="172" width="220" height="16" fill="${stripe}"/><circle cx="52" cy="212" r="17" fill="#fff" stroke="#000" stroke-width="6"/><circle cx="208" cy="212" r="17" fill="#fff" stroke="#000" stroke-width="6"/><path d="M88 202H172M88 212H172M88 222H172" stroke="#000" stroke-width="5"/><rect x="8" y="238" width="244" height="20" rx="6"/><rect x="66" y="231" width="128" height="34" rx="4" fill="#fff" stroke="#000" stroke-width="4"/><text x="130" y="255" text-anchor="middle" font-family="Cairo" font-weight="800" font-size="20">${plate}</text></svg>`;
}

/** The bus on its yellow sign: the same picture as the phone icon. */
export const busMark = () => raw(`<svg class="mark-bus" aria-hidden="true" viewBox="0 0 104 76"><rect x="3" y="3" width="98" height="70" rx="12" fill="#FFD23F" stroke="#000" stroke-width="6"/><g transform="translate(11 8) scale(.89)"><path d="M6 14Q6 6 14 6H64Q71 6 74 13L84 34Q86 38 86 43V56H6Z" fill="#0B6E6D"/><path d="M14 15H34V32H14ZM41 15H61V32H41ZM67 15 76 32H67Z" fill="#fff"/><path d="M6 40H86V46H6Z" fill="#D62718"/><circle cx="25" cy="57" r="10"/><circle cx="67" cy="57" r="10"/></g></svg>`);

/** The bus that never leaves the house: a router on the roof, slippers for wheels, and a full signal. */
export function wifiBus({ sign, lang = 'ar' }) {
  const wave = (r) => `<path d="M${190 - r} ${36 - r * 0.42}Q190 ${36 - r * 1.25} ${190 + r} ${36 - r * 0.42}"/>`;
  return html`<svg class="wifibus" aria-hidden="true" viewBox="0 -44 380 374">${raw(`<g class="waves" fill="none" stroke-linecap="round"><g stroke="#000" stroke-width="13">${wave(22)}${wave(40)}${wave(58)}</g><g stroke="#FFD23F" stroke-width="6">${wave(22)}${wave(40)}${wave(58)}</g></g>
  <g stroke="#000" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M126 26L112-22M254 26L268-22" stroke-width="13"/><path d="M126 26L112-22M254 26L268-22" stroke="#fff" stroke-width="4"/><rect x="104" y="24" width="172" height="26" rx="6" fill="#fff"/><path d="M24 262V98Q24 46 78 46H302Q356 46 356 98V262Q356 274 344 274H36Q24 274 24 262Z" fill="#86D0F0"/></g>
  <g><circle cx="122" cy="37" r="4.5" fill="#0B6E6D"/><circle cx="138" cy="37" r="4.5" fill="#0B6E6D"/><circle cx="154" cy="37" r="4.5" fill="#D62718"/></g>
  <path d="M27 210H353V226H27Z" fill="#fff" stroke="#000" stroke-width="4"/><path d="M62 120H318L330 206H50Z" fill="#1E1440" stroke="#000" stroke-width="5" stroke-linejoin="round"/>
  <g fill="#fff"><circle cx="118" cy="156" r="15"/><circle cx="196" cy="156" r="15"/></g><g fill="#000"><circle cx="122" cy="158" r="7"/><circle cx="200" cy="158" r="7"/></g><path d="M140 182q17 13 34 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
  <g stroke="#000" stroke-width="4" stroke-linejoin="round"><path d="M238 152h64l6 40h-68z" fill="#fff"/><path d="M228 192h90l6 12h-98z" fill="#9FB4BC"/></g><path d="M250 164h32M250 175h22" stroke="#0B6E6D" stroke-width="5" stroke-linecap="round"/>
  <g fill="#FFD23F" stroke="#000" stroke-width="4"><circle cx="60" cy="246" r="11"/><circle cx="320" cy="246" r="11"/></g><rect x="136" y="236" width="108" height="26" rx="4" fill="#fff" stroke="#000" stroke-width="4"/><g fill="#000"><rect x="160" y="250" width="8" height="6"/><rect x="174" y="246" width="8" height="10"/><rect x="188" y="242" width="8" height="14"/><rect x="202" y="239" width="8" height="17"/></g>
  <g stroke="#000" stroke-width="5"><path d="M34 316q-6-34 32-38q44-2 46 22q2 16-14 16z" fill="#D62718"/><path d="M346 316q6-34-32-38q-44-2-46 22q-2 16 14 16z" fill="#D62718"/></g><circle cx="66" cy="288" r="9" fill="#fff"/><circle cx="314" cy="288" r="9" fill="#fff"/>
  <rect x="116" y="62" width="148" height="44" rx="6"/>`)}<text x="190" y="${lang === 'ar' ? 96 : 95}" text-anchor="middle" font-family="Rakkas" font-size="34" fill="#FFD23F">${sign}</text></svg>`;
}

const GIFT = (x, y, w, h, a, b) => `<g stroke="#000" stroke-width="4"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${a}"/><path d="M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}" stroke="#000" stroke-width="10"/><path d="M${x + w / 2} ${y + 1}v${h - 2}M${x + 2} ${y + h / 2}h${w - 4}" stroke="${b}" stroke-width="5"/></g>`;
export const gift = () => raw(`<svg viewBox="0 0 60 66" aria-hidden="true">${GIFT(4, 18, 52, 44, '#FFD23F', '#D62718')}<path d="M30 18q-18-20-22-4q0 8 22 4q18-20 22-4q0 8-22 4z" fill="#D62718" stroke="#000" stroke-width="4"/></svg>`);
const deer = (x, y) => `<g transform="translate(${x} ${y})" stroke="#000" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><g class="leg"><path d="M14 44L4 66M22 46L30 68"/></g><g class="leg two"><path d="M58 44L50 68M66 42L80 62"/></g><path d="M8 26Q30 16 60 22L74 4Q86-2 96 8L106 14Q104 24 92 22L82 24L72 44Q40 52 14 46Q4 40 8 26Z" fill="#9A5B2E"/><path d="M8 28L0 20" /><path d="M80 4L76-16M78-6L66-14M88 2L94-18M92-8L104-14" fill="none"/><circle cx="105" cy="13" r="5" fill="#D62718"/><circle cx="90" cy="9" r="1.6" fill="#000"/><path d="M58 22L66 44" stroke="#D62718" stroke-width="7"/></g>`;
/** Santa works as the conductor now: hanging out of the door of a flying microbus, towing his greeting behind him. */
export function santaBus(lang = 'ar', her = false) {
  const ar = lang === 'ar';
  // One tall line in Arabic, two in English: the banner is short.
  const lines = ar ? [[123, 34, her ? 'كل سنة وإنتي مسافرة' : 'كل سنة وإنت مسافر']] : [[108, 26, 'Next year:'], [133, 26, 'somewhere new']];
  const turn = (inside) => (ar ? `<g transform="translate(760 0) scale(-1 1)">${inside}</g>` : inside);
  return raw(`<svg viewBox="0 0 760 190" aria-hidden="true">${turn(`
  <path d="M262 112H282" stroke="#000" stroke-width="4"/><path d="M498 116Q540 96 566 112T648 104" fill="none" stroke="#D62718" stroke-width="5"/>
  <path d="M6 82H262V142H6L24 112Z" fill="#fff" stroke="#000" stroke-width="5" stroke-linejoin="round"/>
  ${GIFT(318, 18, 38, 30, '#D62718', '#fff')}${GIFT(360, 6, 34, 42, '#0B6E6D', '#FFD23F')}${GIFT(398, 22, 44, 26, '#fff', '#D62718')}<path d="M306 50H462" stroke="#000" stroke-width="6"/>
  <path d="M282 150V74Q282 52 304 52H452Q474 52 484 72L500 108Q504 114 504 124V150Q504 156 498 156H288Q282 156 282 150Z" fill="#FFD23F" stroke="#000" stroke-width="5"/><path d="M284 122H502" stroke="#D62718" stroke-width="10"/>
  <g fill="#CBEDEB" stroke="#000" stroke-width="4"><rect x="296" y="66" width="38" height="36" rx="4"/><rect x="342" y="66" width="38" height="36" rx="4"/><path d="M448 66H458Q466 66 470 74L482 102H448Z"/></g>
  <rect x="390" y="62" width="48" height="90" fill="#1E1440" stroke="#000" stroke-width="4"/>
  <g stroke="#000" stroke-width="4" stroke-linejoin="round"><path d="M398 152V116Q400 96 420 96Q442 98 442 122V152Z" fill="#D62718"/><path d="M438 110L472 88L478 98L444 126Z" fill="#D62718"/><circle cx="480" cy="88" r="9" fill="#fff"/><path d="M398 134H442" stroke-width="7"/><circle cx="422" cy="80" r="17" fill="#F0B893"/><path d="M404 82Q404 112 424 114Q444 110 440 82Q430 92 422 88Q414 92 404 82Z" fill="#fff"/><path d="M402 72Q408 44 438 48Q452 52 450 66L440 62Q438 62 440 72Z" fill="#D62718"/><rect x="399" y="66" width="44" height="11" rx="5.5" fill="#fff"/><circle cx="451" cy="68" r="7" fill="#fff"/></g><circle cx="417" cy="82" r="1.8"/><circle cx="429" cy="82" r="1.8"/>
  <g class="puffy" fill="#fff" stroke="#000" stroke-width="4"><circle cx="330" cy="162" r="13"/><circle cx="350" cy="168" r="10"/><circle cx="456" cy="162" r="13"/><circle cx="476" cy="168" r="10"/></g>
  ${deer(560, 86)}${deer(648, 78)}`)}
  ${lines.map(([y, size, words]) => `<text x="${ar ? 760 - 140 : 142}" y="${y}" text-anchor="middle" font-family="Rakkas" font-size="${size}" direction="${ar ? 'rtl' : 'ltr'}">${words}</text>`).join('')}</svg>`);
}

/** The back window is where a microbus says what it thinks. */
export const busBack = (lang = 'ar') => raw(`<svg class="busback" aria-hidden="true" viewBox="0 0 520 430"><rect x="58" y="372" width="70" height="56" rx="10"/><rect x="392" y="372" width="70" height="56" rx="10"/><path d="M30 366V92Q30 14 112 14H408Q490 14 490 92V366Q490 388 466 388H54Q30 388 30 366Z" fill="#FFD23F" stroke="#000" stroke-width="8"/><rect x="72" y="48" width="376" height="178" rx="16" fill="#1E1440" stroke="#000" stroke-width="8"/><rect x="34" y="246" width="452" height="22" fill="#D62718"/><rect x="34" y="268" width="452" height="8" fill="#fff"/><path d="M260 276V384" stroke="#000" stroke-width="5"/><rect x="${lang === 'ar' ? 286 : 214}" y="304" width="22" height="9" rx="4"/><g stroke="#000" stroke-width="6"><rect x="48" y="292" width="42" height="66" rx="8" fill="#D62718"/><rect x="430" y="292" width="42" height="66" rx="8" fill="#D62718"/><path d="M48 326H90M430 326H472"/></g><rect x="14" y="368" width="492" height="28" rx="9"/><rect x="190" y="336" width="140" height="44" rx="5" fill="#fff" stroke="#000" stroke-width="5"/></svg>`);

const block = (x, w, h, i, cls) => {
  const y = 300 - h;
  const cols = Math.floor((w - 14) / 18);
  const rows = Math.floor((h - 26) / 26);
  let out = `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out += `<rect class="${(i * 7 + r * 5 + c * 3) % 6 === 0 ? 'lit' : 'pane'}" x="${x + 9 + c * 18}" y="${y + 16 + r * 26}" width="9" height="13"/>`;
  const roof = [
    `<path class="wire" d="M${x + w - 18} ${y}v-12M${x + w - 28} ${y - 14}a12 12 0 0 0 20 9z"/>`,
    `<path class="${cls}" d="M${x + 8} ${y}v-9h4v-15h18v15h4v9z"/>`,
    `<path class="wire" d="M${x + 6} ${y - 14}H${x + w - 6}M${x + 6} ${y}v-18M${x + w - 6} ${y}v-18"/><path class="cloth" d="M${x + 14} ${y - 14}h9v12h-9zM${x + 28} ${y - 14}h7v9h-7zM${x + 40} ${y - 14}h10v14h-10z"/>`,
    `<path class="wire" d="M${x + 12} ${y}v-24M${x + 5} ${y - 22}h14M${x + 7} ${y - 16}h10"/>`,
  ][i % 4];
  return out + roof;
};
const palmTree = (x, h) => `<g class="palm"><path d="M${x} 300Q${x + 8} ${300 - h / 2} ${x + 2} ${300 - h}"/><path d="M${x + 2} ${300 - h}q-14-22-36-12M${x + 2} ${300 - h}q-24-6-34 14M${x + 2} ${300 - h}q14-22 36-12M${x + 2} ${300 - h}q24-6 34 14M${x + 2} ${300 - h}q0-20-8-30"/></g>`;

/** Cairo from the bridge: flats, dishes, washing lines, water tanks, the tower and the birds. Colours come from the page, so night falls on it too. */
export function skyline() {
  const far = [[0, 90, 120], [96, 70, 164], [172, 110, 98], [288, 84, 190], [380, 120, 130], [596, 96, 176], [700, 120, 112], [826, 80, 206], [912, 130, 140], [1050, 90, 182], [1148, 110, 118], [1264, 84, 198], [1354, 120, 132], [1480, 120, 170]];
  const near = [[20, 120, 78], [156, 96, 108], [262, 140, 66], [420, 110, 92], [548, 130, 70], [690, 100, 116], [806, 150, 74], [972, 104, 104], [1092, 136, 68], [1244, 100, 112], [1360, 130, 80], [1500, 100, 100]];
  return raw(`<svg class="skyline" aria-hidden="true" viewBox="0 0 1600 300" preserveAspectRatio="xMidYMax slice">${far.map(([x, w, h], i) => block(x, w, h, i, 'far')).join('')}<g class="tower"><path d="M536 300L546 72H562L572 300Z"/><path d="M538 72H570L564 50H544ZM549 50H559L554 6Z"/><path class="wire" d="M546 92L564 130L543 168L567 206L540 244L570 282M562 92L544 130L565 168L541 206L568 244L538 282"/></g>${near.map(([x, w, h], i) => block(x, w, h, i + 1, 'near')).join('')}${palmTree(404, 118)}${palmTree(676, 96)}${palmTree(1236, 124)}${palmTree(1492, 100)}<path class="wire" d="M0 176Q400 214 800 168T1600 182"/><g class="birds"><path d="M330 192q6-8 12 0q6-8 12 0M372 194q5-7 10 0q5-7 10 0M1010 168q6-8 12 0q6-8 12 0M1330 190q5-7 10 0q5-7 10 0"/></g></svg>`);
}

/** Written the way microbuses write them, about the things students go through. */
export const SAYINGS = {
  ar: ['الصبر جميل، بس الديدلاين أجمل', 'متبصليش كده، أنا كمان مستني جواب التوصية', 'على مهلك يا دكتور، ورايا سيستم بيقفل', 'اللي يقدّم بدري ينام مرتاح', 'لو رفضوك هناك، فيه عربية تانية هنا', 'ماتزمّرش، البيان لسه بيتختم', 'سوق على مهلك، شؤون الطلبة بتقفل الساعة ٢', 'العربية قديمة، بس رايحة طوكيو'],
  en: ['Patience is beautiful. Deadlines are not.', 'Do not stare, I am waiting for my letter too', 'I brake for deadlines', 'Apply early, sleep well', 'Rejected there? Another bus leaves here', 'Do not honk, my transcript is being stamped', 'Drive slowly, student affairs closes at two', 'Old bus. Going to Tokyo anyway.'],
};
export const saying = (lang, n) => SAYINGS[lang][((n % 8) + 8) % 8];

/** Tea in a glass on a brass tray, as every café on a station serves it. */
export const teaTray = () => html`<svg class="teatray" viewBox="0 0 360 300" aria-hidden="true"><g stroke="#000" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"><path d="M40 300V236M320 300V236" fill="none" stroke-width="14"/><path d="M14 222h332v22H14z" fill="#0B6E6D"/><ellipse cx="180" cy="212" rx="142" ry="20" fill="#FFD23F"/><ellipse cx="180" cy="208" rx="112" ry="11" fill="none" stroke-width="4"/>
  <path d="M118 74h84l-11 128a10 8 0 0 1-10 7h-42a10 8 0 0 1-10-7z" fill="#fff"/><path d="M122.500 112h75l-8 88a9 7 0 0 1-9 6h-41a9 7 0 0 1-9-6z" fill="#D62718" stroke="none"/><path d="M118 74h84l-11 128a10 8 0 0 1-10 7h-42a10 8 0 0 1-10-7z" fill="none"/><path d="M140 126l5 62" stroke="#fff" stroke-width="6" opacity=".7"/>
  <path d="M176 84c10-34 34-42 52-36-4 20-20 36-52 36z" fill="#2E9E6B"/><path d="M170 82c-2-26 8-46 24-52 8 18 0 40-24 52z" fill="#2E9E6B"/>
  <path d="M232 168h52v34a6 6 0 0 1-6 6h-40a6 6 0 0 1-6-6z" fill="#FFC9D6"/><path d="M240 154h16v14h-16zM258 150h16v18h-16z" fill="#fff"/><path d="M60 204l46-6" stroke-width="9"/><ellipse cx="54" cy="204" rx="15" ry="8" fill="#fff"/></g>
  <path class="steam" d="M140 54c-10-12 8-18 0-32M162 50c-10-12 8-18 0-34" fill="none" stroke="#000" stroke-width="6" stroke-linecap="round"/></svg>`;
