// Runs one room's auction on the server, so no player's phone or connection can stop it.
// A browser starts the room and hands it over (see `offer` in app.js). If this server goes away, a browser carries on and hands it back.
import Engine from './engine.cjs';
import PLAYERS from './players.cjs';
const { TEAMS, Auction, signature } = Engine, SIG = signature(PLAYERS), has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const BEAT = 1500, GRACE = 700, ONLINE = 9000, AWAY = 30000, HOSTGONE = 15000, EMPTY = 10000;
// What changed from a to b: objects go key by key ($ lists the removed keys), anything else goes whole. net.js puts it back together.
const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
export function diff(a, b) {
  const o = {}, gone = Object.keys(a).filter(k => !has(b, k)); if (gone.length) o.$ = gone;
  for (const k in b) if (!has(a, k)) o[k] = b[k]; else if (plain(a[k]) && plain(b[k])) { const d = diff(a[k], b[k]); if (Object.keys(d).length) o[k] = d; } else if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) o[k] = b[k];
  return o;
}
export function createGame(code, room, m) {
  if (m.s?.sig !== SIG || !Number.isFinite(m.term)) return null;
  const s = m.s, seen = new Map(), sids = {}, done = new Set(), born = Date.now();
  const hid = 'z' + Math.random().toString(36).slice(2, 8), term = m.term + 1;
  let seq = 0, res = -1, sent = 0, beat = 0, ans = 0, no = 0, goAt = m.go > 0 ? born + m.go : 0, some = born, empty = false, since = born;
  s.own ||= String(m.pid || ''); const names = new Map();
  if (m.pid) seen.set(String(m.pid), born); if (m.sid) sids[m.pid] = m.sid;
  const ago = pid => Date.now() - (seen.get(pid) || 0);
  const crew = () => [...seen.keys()].filter(p => ago(p) < ONLINE), seated = () => Object.values(s.teams).map(t => t.pid).filter(Boolean);
  const away = pid => Date.now() - born > AWAY && ago(pid) > AWAY;
  // One person is the host and has the controls. They can give that to anyone connected. If they quit or are gone for 15 s, it passes on for good.
  const on = p => ago(p) < ONLINE, pass = () => { const p = eng.heir(on) || crew().find(p => p !== s.own); if (p) eng.give(p, names.get(p)); };
  const last = {}, send = o => {
    const x = JSON.stringify(o), now = JSON.parse(x), was = last[o.k], d = was && 'd' + JSON.stringify({ k: o.k, d: diff(was, now) }); last[o.k] = now;
    for (const w of room) if (w.readyState === 1 && w.bufferedAmount < 1e6) {
      if (!w.base) { w.send('r' + x); continue; }
      w.send(was && w.base[o.k] === was ? d : 'f' + x); w.base[o.k] = now;
    }
  };
  function publish(full, gone) {
    const m = { term, hid, hn: '', hp: '', srv: 1, own: s.own, v: 6, gone, seq: ++seq, crew: crew(), aw: seated().filter(away), ol: s.order.length, br: [...room].filter(w => w.mq && w.pid && Date.now() - w.heard < 3500).slice(0, 2).map(w => w.pid) }, left = eng.left();
    beat = Date.now();
    if (full || s.phase === 'lobby' || !s.order.length || s.order.length !== sent) { sent = s.order.length; res = s.res;   // the running order goes out only when it changes
      send({ k: 'full', ...m, s: { ...s, left } }); }
    else if (s.res !== res) { res = s.res; const { order, log, ...rest } = s; send({ k: 'lot', ...m, s: { ...rest, left }, log: log.slice(-8) }); }
    else send({ k: 'now', ...m, s: { at: s.at, bid: s.bid, by: s.by, phase: s.phase, left, pass: s.pass, res: s.res, rtm: s.rtm, was: s.was }, log: s.log.slice(-4) });
  }
  const eng = new Auction(PLAYERS, s, { live: true, grace: GRACE, away, onChange: () => publish() });
  const answer = () => { ans ||= setTimeout(() => { ans = 0; try { publish(true); } catch (e) { console.error('answer failed', e?.message); } }, 100); };
  // Ten people pressing at the same moment: one bid counts, and the other nine share one reply instead of getting nine.
  const refuse = () => { no ||= setTimeout(() => { no = 0; try { publish(); } catch (e) { console.error('reply failed', e?.message); } }, 15); };
  const CTL = { start: () => eng.start(), pause: () => { goAt = 0; eng.pause(); }, resume: () => { goAt = 0; eng.resume(); }, skip: () => eng.skipSet(), finish: () => eng.finish(), recall: () => eng.recall(), host: x => { if (typeof x?.pid === 'string' && on(x.pid)) eng.give(x.pid, names.get(x.pid)); }, set: x => eng.set(x || {}) };
  function hear(m, ws) {
    if (typeof m.pid !== 'string' || typeof m.sid !== 'string' || sids[m.pid] && sids[m.pid] !== m.sid) return;
    if (m.rl) { ws.pid = m.pid; ws.mq = !!m.mq; }
    if (done.has(m.id)) return; done.add(m.id); if (done.size > 600) done.delete(done.values().next().value);
    sids[m.pid] = m.sid; seen.set(m.pid, Date.now()); some = Date.now();
    const t = Object.keys(s.teams).find(k => s.teams[k].pid === m.pid) || '', name = String(m.name || 'Guest').slice(0, 20);
    names.set(m.pid, name);
    if (m.k === 'hello') answer();
    else if (m.k === 'sit' && has(TEAMS, m.t)) { eng.sit(m.pid, name, m.t); answer(); }
    else if (m.k === 'leave') { seen.delete(m.pid); eng.leave(m.pid); if (m.pid === s.own) pass(); answer(); }
    else if (m.k === 'bid') { if (!eng.bid(t, m.lot, m.amount)) refuse(); }
    else if (m.k === 'pass') { if (!eng.pass(t, m.lot)) refuse(); }
    else if (m.k === 'unpass') { if (!eng.unpass(t, m.lot)) refuse(); }
    else if (m.k === 'keep') { if (!eng.keep(t, m.ids)) publish(); }
    else if (m.k === 'ready') { if (!eng.ready(t, !!m.v, m.ids)) publish(); }
    else if (m.k === 'match') { if (!eng.match(t, m.lot, m.step, m.v)) publish(); }
    else if (m.k === 'say' && String(m.x || '').trim()) eng.say(name, t, m.x);
    else if (m.k === 'ctl' && m.pid === s.own && has(CTL, m.op)) CTL[m.op](m.x);
  }
  answer();
  return {
    term, state: s, hear, answer, publish, copy: () => ({ term, pid: s.own, go: s.phase === 'paused' && empty ? 5000 : 0, s: { ...s, left: eng.left() } }), stop: () => { clearTimeout(ans); clearTimeout(no); }, idle: () => Date.now() - some,
    tick() {
      const now = Date.now();
      if (now - some > EMPTY) { if (!empty) { empty = true; eng.pause('Everyone left, so the auction is paused.'); } return; }   // nobody is connected
      if (empty) { empty = false; since = now; if (s.phase === 'paused') goAt = now + 5000; }
      if (goAt && now >= goAt) { goAt = 0; eng.resume(); }
      if (now - Math.max(since, seen.get(s.own) || 0) > HOSTGONE) pass();
      eng.tick(); if (now - beat > BEAT) publish();
    },
  };
}
