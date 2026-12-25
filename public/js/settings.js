// One place for the name and the public addresses. After changing anything here, run: npm run build
export const SETTINGS = {
  name: { ar: 'رايح فين؟', en: 'Rayeh Feen' },
  file: 'rayeh-feen', // the name, where only plain letters are allowed
  tagline: { ar: 'شوف تركب أنهي فرصة، وورقك ناقص إيه', en: 'See which opportunities you can really catch, and which papers are missing' },
  url: 'https://rayehfeen.github.io', // the public address, without a slash at the end
  telegram: null,   // public channel link, once it exists
  androidFile: 'download/rayeh-feen.apk', // the Android app inside the site; npm run android puts it there
  // Optional sign-in and the café. While this is null there is no sign-in button anywhere and the site never contacts Google.
  // To turn it on, follow cafe/README.md. These four values are public by design: the rules in cafe/firestore.rules do the guarding.
  // { apiKey: '…', authDomain: '….firebaseapp.com', projectId: '…', appId: '…', with: ['google'] }   with: google, facebook, x
  firebase: { apiKey: 'AIzaSyBCKM8dU2cQRUTczyUUCH_7qT3uU6fRvhM', authDomain: 'rayehfeen-759b4.firebaseapp.com', projectId: 'rayehfeen-759b4', appId: '1:610557823301:web:fcb05a1bc989517ab3562c', with: ['google'] },
};
/** The name and what follows it. The Arabic name asks a question, so what follows is its answer. */
export const after = (lang, rest) => `${SETTINGS.name[lang]}${lang === 'ar' ? '' : ':'} ${rest}`;
