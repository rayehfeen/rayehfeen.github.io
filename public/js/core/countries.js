import { writeCountry } from './format.js';

// Arab countries first, in the order students are likely to look for them, then the rest by name.
const ARAB = ['EG', 'SD', 'SA', 'JO', 'PS', 'SY', 'LB', 'IQ', 'YE', 'LY', 'TN', 'DZ', 'MA', 'AE', 'KW', 'QA', 'BH', 'OM', 'MR', 'SO', 'DJ', 'KM'];
const REST = 'AF AL AM AO AR AT AU AZ BA BD BE BF BG BI BJ BO BR BW BY CA CD CF CG CH CI CL CM CN CO CR CU CV CY CZ DE DK DO EC EE ER ES ET FI FR GA GB GE GH GM GN GR GT GW HN HR HT HU ID IE IL IN IR IS IT JM JP KE KG KH KR KZ LA LK LR LS LT LU LV MD ME MG MK ML MM MN MU MW MX MY MZ NA NE NG NI NL NO NP NZ PA PE PH PK PL PT PY RO RS RU RW SE SG SI SK SL SN SS SV TD TG TH TJ TL TM TR TW TZ UA UG US UY UZ VE VN ZA ZM ZW'.split(' ');

/** The names people use, where the built-in list uses a longer one. */
const SAY = { PS: ['فلسطين', 'Palestine'], AE: ['الإمارات', 'UAE'], SA: ['السعودية', 'Saudi Arabia'] };

export function countryList(lang) {
  const named = (codes) => codes.map((c) => [c, SAY[c]?.[lang === 'ar' ? 0 : 1] ?? writeCountry(c, lang)]);
  return { arab: named(ARAB), rest: named(REST).sort((a, b) => a[1].localeCompare(b[1], lang)) };
}
export const countryName = (code, lang) => SAY[code]?.[lang === 'ar' ? 0 : 1] ?? writeCountry(code, lang);
