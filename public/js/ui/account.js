// The only file that talks to Google. It is read when someone opens the café, and never before.
// What goes out: the sign-in itself, the seat, and the posts. The card, the papers and the CV are not known here.
import { postName } from '../core/cafe.js';

const FROM = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const WITH = { google: 'GoogleAuthProvider', facebook: 'FacebookAuthProvider', x: 'TwitterAuthProvider' };
const PAGE = 40;
/** Google wants a fresh sign-in before it deletes an account. */
const FRESH = 4 * 60 * 1000;

export async function openAccount(settings, lang, load = (part) => import(`${FROM}${part}.js`)) {
  const [{ initializeApp }, auth, db] = await Promise.all(['app', 'auth', 'firestore-lite'].map(load));
  const { with: _, ...config } = settings;
  const app = initializeApp(config);
  const door = auth.getAuth(app);
  door.languageCode = lang;
  await door.authStateReady();
  const store = db.getFirestore(app);
  const me = () => door.currentUser?.uid ?? null;
  const at = (...path) => db.doc(store, ...path);
  const doorAt = at('cafe', 'door');
  const seatAt = () => at('seats', me());
  const read = async (...rules) => (await db.getDocs(db.query(db.collection(store, 'posts'), ...rules, db.limit(PAGE)))).docs
    .map((d) => ({ id: d.id, ...d.data() })).map((p) => ({ ...p, at: p.at?.toDate?.().toISOString() ?? null }));
  const is = (key, value) => db.where(key, '==', value);

  return {
    who: async () => me(),
    signIn: async (by) => (await auth.signInWithPopup(door, new auth[WITH[by]]())).user.uid,
    signOut: () => auth.signOut(door),
    door: async () => { const d = await db.getDoc(doorAt); return d.exists() ? d.data() : { seats: 0, open: false }; },
    seated: async () => (await db.getDoc(seatAt())).exists(),
    isOwner: async () => (await db.getDoc(at('owners', me()))).exists(),
    async sit() {
      const there = (await db.getDoc(doorAt)).exists();
      const b = db.writeBatch(store);
      b.set(seatAt(), { at: db.serverTimestamp() });
      if (there) b.update(doorAt, { seats: db.increment(1) }); else b.set(doorAt, { seats: 1, open: false });
      await b.commit();
    },
    /** Posts first, then the seat, then the account, so nothing is left behind without an owner. */
    async leave() {
      const user = door.currentUser;
      if (Date.now() - Date.parse(user.metadata.lastSignInTime) > FRESH) {
        const by = Object.keys(WITH).find((k) => auth[WITH[k]].PROVIDER_ID === user.providerData[0]?.providerId) ?? 'google';
        await auth.reauthenticateWithPopup(user, new auth[WITH[by]]());
      }
      for (let mine = await read(is('by', me())); mine.length; mine = await read(is('by', me()))) {
        const b = db.writeBatch(store);
        for (const p of mine) b.delete(at('posts', p.id));
        await b.commit();
      }
      if ((await db.getDoc(seatAt())).exists()) {
        const b = db.writeBatch(store);
        b.delete(seatAt());
        b.update(doorAt, { seats: db.increment(-1) });
        await b.commit();
      }
      await auth.deleteUser(user);
    },
    setOpen: (open) => db.updateDoc(doorAt, { open }),
    /** A post Google will not show us is, for the reader, a post that is gone. */
    one: async (id) => { try { const d = await db.getDoc(at('posts', id)); return d.exists() ? { id, ...d.data(), at: d.data().at?.toDate?.().toISOString() ?? null } : null; } catch (err) { if (err.code === 'permission-denied') return null; throw err; } },
    posts: async (to) => { const list = await read(is('state', 'up'), is('to', to)); return to ? list.reverse() : list; },
    mine: () => read(is('by', me())),
    waiting: () => read(db.where('state', 'in', ['waiting', 'reported'])),
    async send({ nick, text, topic, to }) {
      const b = db.writeBatch(store);
      b.set(at('posts', postName()), { by: me(), nick, text, topic, to, state: 'waiting', at: db.serverTimestamp() });
      b.update(seatAt(), { last: db.serverTimestamp() });
      await b.commit();
    },
    remove: (id) => db.deleteDoc(at('posts', id)),
    report: (id) => db.updateDoc(at('posts', id), { state: 'reported' }),
    async decide(id, state) {
      const reported = (await db.getDoc(at('posts', id))).data()?.state === 'reported';
      await db.updateDoc(at('posts', id), { state, ...(reported && { settled: true }) });
    },
  };
}
