// The rules of a post in the café. Google checks the same ones again (cafe/firestore.rules), so change both together.

/** The café opens when this many seats are taken. An empty room helps nobody. */
export const SEATS = 100;
export const LONG = 500;
export const SHORT = 8;
export const TOPICS = ['question', 'story', 'papers', 'together'];
const NAME = [2, 20];

const digits = (s) => s.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
const LINK = /https?:|www\.|(?:^|[^\p{L}\p{N}@.])(?:[a-z0-9-]+\.)+(?:com|net|org|info|me|io|ly|co|app|site|online|xyz|link|gle|eg|biz|top|shop|club)(?![a-z0-9])/iu;
const MAIL = /[^\s@]+@[^\s@]+\.[a-z]{2,}/i;
const HANDLE = /(?:^|\s)@[a-z0-9_.]{3,}/i;
/** Nine digits in a row, or a number that starts the way a phone does, however it is broken up. */
const PHONE = /\d{9,}|(?:\+|(?<!\d)0)\d(?:[\s().-]*\d){7,}/;

/** @returns why this cannot be posted, or null */
export function postTrouble({ text = '', nick = '' }) {
  const said = digits(String(text)).trim();
  const name = String(nick).trim();
  if (name.length < NAME[0] || name.length > NAME[1] || !/\p{L}/u.test(name) || LINK.test(name) || /@|\d{5}/.test(digits(name))) return 'nick';
  if (said.length < SHORT) return 'short';
  if (said.length > LONG) return 'long';
  if (MAIL.test(said)) return 'email';
  if (LINK.test(said)) return 'link';
  if (HANDLE.test(said)) return 'handle';
  return PHONE.test(said) ? 'phone' : null;
}

/** Newest first when the names are read in order, so no extra index has to be made at Google. */
export const postName = (now = Date.now(), random = Math.random()) => `${String(9999999999999 - now)}${random.toString(36).slice(2, 8).padEnd(6, '0')}`;
