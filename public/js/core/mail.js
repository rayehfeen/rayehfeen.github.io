// A message to us, already saying which opportunity it is about. The student reads it and sends it from their own mail.
const SAY = {
  ar: { wrong: 'غلطة في', ask: 'اكتب هنا إيه اللي غلط:', idea: 'فرصة مش عندكم', tell: 'اسم الفرصة ولينك صفحتها الرسمية:' },
  en: { wrong: 'Mistake in', ask: "Write what's wrong here:", idea: 'An opportunity you missed', tell: 'Its name and the link to its official page:' },
};
const to = (mail, subject, body) => `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/** Nothing about the student goes in: only the opportunity and its address here. Without an opportunity it is a general message. */
export function mailTo(mail, lang, p, site) {
  const s = SAY[lang];
  return p ? to(mail, `${s.wrong}: ${p.name[lang]}`, `${s.ask}\n\n\n${p.name.en}\n${site}/${lang === 'en' ? 'en/' : ''}ride/${p.id}/`) : to(mail, s.wrong, `${s.ask}\n\n`);
}
export const mailIdea = (mail, lang) => to(mail, SAY[lang].idea, `${SAY[lang].tell}\n\n`);
