// The café as the page sees it: who is here, what is on the wall, and what the last press did.
// It is given an adapter (ui/account.js, or a pretend one in the tests) and never the student's card.
import { postTrouble, TOPICS } from './cafe.js';

const QUIET = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled'];

export const EMPTY_ROOM = { phase: 'wait', door: { seats: 0, open: false }, me: null, posts: [], parent: null, mine: [], waiting: [], to: '', trouble: null, busy: false };

export function openRoom(api, changed) {
  const state = { ...EMPTY_ROOM };
  const show = (x) => { Object.assign(state, x); changed(); };

  async function look() {
    const id = await api.who();
    const door = await api.door();
    const [seated, owner] = id ? await Promise.all([api.seated(), api.isOwner()]) : [false, false];
    const inside = door.open || owner;
    const [posts, parent, mine, waiting] = await Promise.all([inside ? api.posts(state.to) : [], inside && state.to ? api.one(state.to) : null, id ? api.mine() : [], owner ? api.waiting() : []]);
    return { phase: 'ready', door, me: id ? { id, seated, owner } : null, posts, parent, mine, waiting };
  }

  const DO = {
    async signIn(by) { await api.signIn(by); if (!(await api.seated())) await api.sit(); },
    signOut: () => api.signOut(),
    leave: () => api.leave(),
    send: ({ nick, text, topic, to }) => api.send({ nick: nick.trim(), text: text.trim(), topic: TOPICS.includes(topic) ? topic : TOPICS[0], to: to || '' }),
    remove: (id) => api.remove(id),
    report: (id) => api.report(id),
    decide: (id, to) => api.decide(id, to),
    setOpen: (open) => api.setOpen(open),
  };

  return {
    state,
    /** @param to the post whose replies are open, or '' for the wall */
    async enter(to = '') {
      show({ to, trouble: null, ...(state.to !== to && { posts: [], parent: null }) });
      try { show(await look()); } catch (err) { console.warn('Café:', err); show({ phase: 'broken' }); }
    },
    /** @returns true when it was done */
    async act(what, ...given) {
      if (state.busy) return false;
      const trouble = what === 'send' ? postTrouble(given[0]) : null;
      if (trouble) { show({ trouble }); return false; }
      show({ busy: true, trouble: null });
      try {
        await DO[what](...given);
        show({ ...(await look()), busy: false });
        return true;
      } catch (err) {
        if (!QUIET.includes(err.code)) console.warn('Café:', err);
        show({ busy: false, trouble: QUIET.includes(err.code) ? null : err.code === 'auth/popup-blocked' ? 'blocked' : 'failed' });
        return false;
      }
    },
  };
}
