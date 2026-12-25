// The browser's own date, number and country writers. Making one is slow and using one is fast, so each is made once.
const made = new Map();
function keep(Kind, locale, options) {
  const key = `${Kind.name} ${locale} ${JSON.stringify(options)}`;
  if (!made.has(key)) made.set(key, new Kind(locale, options));
  return made.get(key);
}
const place = (lang) => (lang === 'ar' ? 'ar-EG' : 'en-GB');
export const writeDate = (d, lang, options) => keep(Intl.DateTimeFormat, place(lang), options).format(d);
export const writeNumber = (n, lang, options) => keep(Intl.NumberFormat, place(lang), options).format(n);
export const writeCountry = (code, lang) => keep(Intl.DisplayNames, lang === 'ar' ? 'ar' : 'en', { type: 'region' }).of(code);
