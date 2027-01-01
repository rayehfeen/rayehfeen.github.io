// One place for the name and the public addresses. After changing anything here, run: npm run build
export const SETTINGS = {
  name: { ar: 'رايح فين؟', en: 'Rayeh Feen' },
  file: 'rayeh-feen', // the name, where only plain letters are allowed
  tagline: { ar: 'شوف تركب أنهي فرصة، وورقك ناقص إيه', en: 'Find opportunities you can actually apply for' },
  url: 'https://rayehfeen.github.io', // the public address, without a slash at the end
  mail: 'rayehfeen@googlegroups.com', // where students write to us. It is shown on the site; write null to take it off every page.
  server: false, // the small server in worker/, which answers questions and takes reports. While it is off, the site never looks for it and the privacy page does not mention it.
  cafeOpen: false, // true gives the café a place among the main buttons. Until then it is only promised on the station and the front page.
  telegram: null,   // public channel link, once it exists
  androidFile: 'download/rayeh-feen.apk', // the Android app inside the site; npm run android puts it there
  // Counting visits, without cookies and without anything about the person: https://rayehfeen.goatcounter.com. This is the first word of that address, and it is public.
  // To turn it off, write null and run npm run build: nothing is then counted or sent anywhere, and the privacy page says so by itself. Links that tell which app someone came from: ?from=tiktok, instagram, youtube, facebook, whatsapp, telegram, linkedin or x.
  counter: 'rayehfeen',
  google: 'duPJe8_c4m4L5SCaK0l-cQede5fqtf3tj8cuxmoO81E', // the code inside the "HTML tag" line of Google Search Console. It proves the site is yours, and it is public.
  // Optional sign-in and the café. While this is null there is no sign-in button anywhere and the site never contacts Google.
  // To turn it on, follow cafe/README.md. These four values are public by design: the rules in cafe/firestore.rules do the guarding.
  // { apiKey: '…', authDomain: '….firebaseapp.com', projectId: '…', appId: '…', with: ['google'] }   with: google, facebook, x
  firebase: { apiKey: 'AIzaSyBCKM8dU2cQRUTczyUUCH_7qT3uU6fRvhM', authDomain: 'rayehfeen-759b4.firebaseapp.com', projectId: 'rayehfeen-759b4', appId: '1:610557823301:web:fcb05a1bc989517ab3562c', with: ['google'] },
};
/** The name and what follows it. The Arabic name asks a question, so what follows is its answer. */
export const after = (lang, rest) => `${SETTINGS.name[lang]}${lang === 'ar' ? '' : ':'} ${rest}`;
