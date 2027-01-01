{
const { TEAMS, KEEP, RUNS, step, MODES, TIMERS, PHASES, phaseOf, signature, create, Auction } = Engine;
const $ = s => document.querySelector(s), app = $('#app');
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
const store = { get(k) { try { return JSON.parse(localStorage.getItem('gavelxi:' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('gavelxi:' + k, JSON.stringify(v)); } catch {} }, del(k) { try { localStorage.removeItem('gavelxi:' + k); } catch {} } };
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
const ROLE = { B: 'Batsman', W: 'Wicketkeeper', A: 'All-rounder', F: 'Fast bowler', S: 'Spinner' };
// The four sections players are shown in. Fast bowlers and spinners share one.
const CATS = { B: 'Batsmen', F: 'Bowlers', A: 'All-rounders', W: 'Wicketkeepers' }, catOf = p => p[2] === 'S' ? 'F' : p[2];
const SQUAD = ['B', 'F', 'W', 'A'];   // order of the sections inside a team's squad
const badge = p => `<span class="rb ${p[2]}">${ROLE[p[2]]}</span>`;
const LAND = { IND: 'India', AUS: 'Australia', ENG: 'England', SA: 'South Africa', NZ: 'New Zealand', WI: 'West Indies', SL: 'Sri Lanka', AFG: 'Afghanistan', BAN: 'Bangladesh', ZIM: 'Zimbabwe', USA: 'USA' };
const land = p => LAND[p[1]] + (p[1] === 'IND' ? '' : ' <span class="os" title="Overseas player">OS</span>');
const money = l => l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l} L`;
const count = n => `${n} player${n === 1 ? '' : 's'}`;
const NONET = /claude/.test(location.hostname);   // previews inside Claude block connections, so rooms are hidden there
const broken = new Set();   // photos that failed to load once are not tried again
const hasPhoto = i => { const a = PHOTOS.at[PLAYERS[i][0]]; return !!a && !broken.has(a) && !(NONET && /^https/.test(a)); };
// Players without a free photo show their name only.
const photo = (i, cls = 's') => hasPhoto(i) ? `<div class="ph ${cls}"><img src="${esc(PHOTOS.at[PLAYERS[i][0]])}" alt="${esc(PLAYERS[i][0])}" ${cls ? 'loading="lazy"' : 'decoding="sync"'} referrerpolicy="no-referrer"></div>` : '';
const tm = t => `<span class="tm" style="--c:${TEAMS[t][1]};--i:${TEAMS[t][2]}">${t}</span>`;
// Team crests, shown in the Squads section only. They are this game's own drawings, not the official team logos.
// Each symbol is drawn in a 48 by 48 box. f = main colour, d = the shield's colour, for details cut out of the symbol.
const SIGN = {
  // lion, seen from the front
  CSK: '<path class="f" d="M24 1l5 5 7-2 2 7 7 2-2 7 5 5-5 5 2 7-7 2-2 7-7-2-5 4-5-4-7 2-2-7-7-2 2-7-5-5 5-5-2-7 7-2 2-7 7 2z"/><path class="d" d="M24 10c8 0 12 5 12 12 0 5-3 7-4 11-1 4-4 6-8 6s-7-2-8-6c-1-4-4-6-4-11 0-7 4-12 12-12z"/><path class="f" d="M15 19l7 2-1 3c-3 1-5-1-6-5zM33 19l-7 2 1 3c3 1 5-1 6-5zM20 28h8l-3 4v2l4 1-5 2-5-2 4-1v-2z"/>',
  // domed capitol building
  DC: '<path class="f" d="M23 1h2v3l6 2-6 2v2c7 1 11 5 11 11H12c0-6 4-10 11-11zM9 23h30v4H9zM11 29h5v11h-5zM18 29h4v11h-4zM26 29h4v11h-4zM32 29h5v11h-5zM6 42h36v4H6z"/>',
  // crested warrior helmet
  GT: '<path class="f" d="M10 24C10 13 16 8 24 8s14 5 14 16v13l-9 8V31l6-5c-3-3-7-3-9 0v9h-4v-9c-2-3-6-3-9 0l6 5v14l-9-8z"/><path class="f" d="M21 1h6c10 1 16 7 18 17l-5-2C38 8 32 5 24 5S10 8 8 16l-5 2C5 8 11 2 21 1z"/>',
  // chess knight
  KKR: '<path class="f" d="M20 4l5 4c10 2 15 10 15 21 0 4-1 6-2 8H15c0-7 4-10 8-14-4 2-7 2-9 5l-5 1-4-5 9-13 4-3z"/><path class="d" d="M19 14l4-1-2 3zM30 13c5 4 6 12 4 20h-2c2-8 1-14-2-20z"/><path class="f" d="M12 39h28v3H12zM9 43h34v4H9z"/>',
  // elephant, seen from the front
  LSG: '<path class="f" d="M24 5c5 0 8 2 10 5 6-4 12-1 12 7 0 9-5 15-12 14l-4-3-1 8c0 4 1 5 4 5v4c-7 1-10-2-10-8v-1h2v1-1h-2c0 4-1 5-4 5v-4c1 0 1-2 0-9l-5 3C7 32 2 26 2 17c0-8 6-11 12-7 2-3 5-5 10-5z"/><path class="d" d="M16 18l5 2-2 2-3-1zM32 18l-5 2 2 2 3-1zM20 27h8v1h-8zM21 31h6v1h-6zM21 35h5v1h-5z"/>',
  // breaking wave
  MI: '<path class="f" d="M2 36C4 18 14 7 27 7c10 0 17 6 18 14-4-5-9-6-13-4-5 3-5 10 1 13 4 2 8 2 13 0v6z"/><path class="d" d="M8 33c2-11 8-18 17-20-7 5-10 12-9 20z"/><path class="f" d="M2 39q5.500-4 11 0t11 0 11 0 11 0v5q-5.500 4-11 0t-11 0-11 0-11 0z"/>',
  // chess king
  PBKS: '<path class="f" d="M21.500 1h5v4h4v4h-4v4c10-3 18 1 17 10-1 6-5 9-7 14h-25c-2-5-6-8-7-14-1-9 7-13 17-10V9h-4V5h4z"/><path class="d" d="M22 18v14h-6c-2-4-6-6-6-10 0-5 6-7 12-4zM26 18v14h6c2-4 6-6 6-10 0-5-6-7-12-4z"/><path class="f" d="M10 39h28v3H10zM7 43h34v4H7z"/>',
  // crossed swords
  RCB: '<path class="f" d="M4 2l8 3 28 28-5 5L7 10zM44 2l-8 3L8 33l5 5L41 10zM31 41l12-12 2 3-4 4 5 6-4 4-6-5-3 3zM17 41L5 29l-2 3 4 4-5 6 4 4 6-5 3 3z"/><path class="d" d="M10 8l25 25-1 1L9 9zM38 8L13 33l1 1L39 9z"/>',
  // crown
  RR: '<path class="f" d="M4 14l10 9L24 5l10 18 10-9-4 22H8z"/><circle class="f" cx="4" cy="12" r="3.500"/><circle class="f" cx="24" cy="4.500" r="4"/><circle class="f" cx="44" cy="12" r="3.500"/><path class="f" d="M8 39h32v6H8z"/><path class="d" d="M24 22l5 6-5 6-5-6zM13 29l2.500 3-2.500 3-2-3zM35 29l2 3-2 3-2.500-3z"/>',
  // rising sun
  SRH: '<path class="f" d="M11 32a13 13 0 0 1 26 0zM22 2h4l1 12h-6zM5 10l3-3 9 9-4 4zM43 10l-3-3-9 9 4 4zM0 25l1-4 10 5-1 4zM48 25l-1-4-10 5 1 4zM2 35h44v3H2zM8 40h32v3H8zM15 45h18v3H15z"/>',
};
const crest = t => { const [, c, i] = TEAMS[t], dark = i !== '#fff'; return `<svg class="crest" viewBox="0 0 96 108" role="img" aria-label="${t} crest" style="--f:${i};--d:${c}"><path fill="#f3efe2" d="M48 1l12 7c10 5 20 6 33 5v43c0 25-17 40-45 51C20 96 3 81 3 56V13c13 1 23 0 33-5z"/><path fill="${c}" d="M48 7l10 6c9 4 18 6 30 5v38c0 21-14 34-40 45C22 90 8 77 8 56V18c12 1 21-1 30-5z"/><path fill="#fff" opacity=".16" d="M48 7L38 13c-9 4-18 6-30 5v38c0 21 14 34 40 45z"/><path fill="none" stroke="${i}" stroke-opacity=".5" stroke-width="1.500" stroke-dasharray="4 3" d="M48 13l8 5c8 3 16 5 26 5v33c0 17-11 28-34 38C25 84 14 73 14 56V23c10 0 18-2 26-5z"/><svg x="27" y="21" width="42" height="42" viewBox="0 0 48 48">${SIGN[t]}</svg><path fill="#f3efe2" d="M1 68l9-3v3h76v-3l9 3-4 9 4 9-9-1v3H10v-3l-9 1 4-9z"/><text x="48" y="84" text-anchor="middle" font-size="17" font-weight="800" letter-spacing="1" fill="${dark ? i : c}">${t}</text></svg>`; };
let toastT; const toast = x => { const e = $('#toast'); e.textContent = x; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2600); };

const me = store.get('me') || { pid: rid(8), sid: rid(16), name: '' };
store.set('me', me);
let G = null;   // current game: { s, host, net, eng, code, solo }
let view = 'home', tab = 'log', drawn = {}, F = { q: '', r: '', t: '', p: '', s: '' }, timeAt = 0, openTm = '', online = 0;
const mine = () => G && Object.keys(G.s.teams).find(t => G.s.teams[t].pid === me.pid) || '';
const status = () => { $('#net').textContent = !G || G.solo ? '' : G.host ? (online ? 'Online' : 'Connecting…') : !G.s ? 'Connecting…' : !online || Date.now() - (G.heard || 0) > 5000 ? 'Reconnecting…' : 'Online'; $('#net').className = /ing/.test($('#net').textContent) ? 'off' : 'on'; };

/* ---------- hosting and joining ---------- */
const SIG = signature(PLAYERS), COUNT = PHASES.map((_, i) => PLAYERS.filter(p => phaseOf(p[5]) === i + 1).length);
const savedGame = () => { const g = store.get('game'); return g?.state?.sig === SIG ? g : null; };   // ignore saves from an older player list
const BEAT = 1500, GRACE = 700, SILENT = 6000, TURN = 2500, GONE = 4500, RESUME = 3000;
const PHONE = matchMedia('(pointer: coarse)').matches;
const roomOf = (code, x) => ({ code, solo: false, host: false, s: null, net: null, term: 0, hid: '', seq: 0, crew: [], ...x });
const save = () => { if (G?.s && (G.host || boss())) store.set('game', { solo: G.solo, state: { ...G.s, left: leftMs() }, term: G.term }); };

/* The host runs the auction and tells the room about every change. If the host goes quiet, the next connected
   player's browser takes over from its own copy. Each host has a higher term than the last, and the highest wins. */
function host(code, state, solo, x = {}) {
  if (!x.net) leaveGame(true);
  state.own ||= me.pid;
  const g = G = roomOf(code, { solo, host: true, s: state, term: (x.term || 0) + 1, hid: rid(6), net: x.net || null, seen: new Map(), sids: {}, born: Date.now(), done: new Set(), saved: 0, res: -1 });
  g.eng = new Auction(PLAYERS, state, { grace: solo ? 0 : GRACE, away: pid => !here(pid), note: x.note, onChange: () => {
    if (G !== g) return;
    const now = Date.now(); if (now - g.saved > 1500 || state.phase !== 'bid') { g.saved = now; save(); }
    publish(); draw();
  } });
  if (!solo) { if (!g.net) g.net = link(code); g.net.host(true); if (g.net.ready) publish(true); }
  view = 'room'; drawn = {}; location.hash = solo ? '' : code; awake(); render();
}
const link = code => Net.connect(code, m => G?.code === code && !G.solo && fromHost(m), m => G?.code === code && hear(m), n => {
  const was = online; online = n; status(); if (!G || !n || was) return;
  if (G.host) publish(true); else { G.up = Date.now(); hello(true); }
});
const VER = 6, HOSTGONE = 15000;
// The host has the controls. It is one person, whichever browser or server runs the auction, and they can give it to someone else.
const chief = () => !G || G.solo ? '' : G.host ? G.s.own : G.own || '', boss = () => !!G && (G.solo || chief() === me.pid);
const others = () => !G?.s || G.solo ? [] : Object.entries(G.s.teams).filter(([, m]) => m.pid && m.pid !== me.pid && here(m.pid));   // who could be host next
// Is this player still connected? The host knows from their pings and tells the others.
const here = pid => pid === me.pid || (G.host ? G.solo || Date.now() - G.born < 8000 || Date.now() - (G.seen.get(pid) || 0) < 16000 : pid === G.hp || G.crew.includes(pid));
const open = t => { const m = G.s.teams[t]; return !m.pid || m.pid !== me.pid && (G.aw ? G.aw.includes(m.pid) : !here(m.pid)); };   // a team anyone may take
const crew = () => { const t = Date.now(); for (const [k, v] of G.seen) if (t - v > 16000) G.seen.delete(k); return [...G.seen.keys()]; };
function publish(full) {
  if (!G?.host || !G.eng || !G.net?.ready) return;
  const s = G.s, m = { term: G.term, hid: G.hid, hn: me.name, hp: me.pid, own: G.s.own, v: VER, rl: G.net.relay ? 1 : 0, gone: G.gone || PHONE && document.hidden ? 1 : 0, seq: ++G.seq, crew: crew(), ol: s.order.length };
  G.beatAt = Date.now();
  if (full || s.phase === 'lobby' || !s.order.length || s.order.length !== G.sent) { G.res = s.res; G.sent = s.order.length; G.net.toRoom({ k: 'full', ...m, s: { ...s, left: G.eng.left() } }); }
  else if (s.res !== G.res) { G.res = s.res; const { order, log, ...rest } = s; G.net.toRoom({ k: 'lot', ...m, s: { ...rest, left: G.eng.left() }, log: log.slice(-8) }); }   // the running order rarely changes, so leave it out
  else G.net.toRoom({ k: 'now', ...m, s: { at: s.at, bid: s.bid, by: s.by, phase: s.phase, left: G.eng.left(), pass: s.pass, res: s.res, rtm: s.rtm, was: s.was }, log: s.log.slice(-4) });
}
// Several people asking at once get one answer.
function answer() { const g = G; g.ans ||= setTimeout(() => { g.ans = 0; if (G === g) publish(true); }, 150); }
function hear(m) {   // host only: requests from guests
  if (!G.host || typeof m.pid !== 'string' || typeof m.sid !== 'string' || m.pid === me.pid) return;
  if (G.sids[m.pid] && G.sids[m.pid] !== m.sid) return;
  if (G.done.has(m.id)) return;   // the same request through the other broker
  G.done.add(m.id); if (G.done.size > 400) G.done.delete(G.done.values().next().value);
  G.sids[m.pid] = m.sid; G.seen.set(m.pid, Date.now());
  const e = G.eng, t = Object.keys(G.s.teams).find(k => G.s.teams[k].pid === m.pid) || '', name = String(m.name || 'Guest').slice(0, 20);
  if (m.k === 'hello') answer();
  else if (m.k === 'sit' && TEAMS[m.t]) { e.sit(m.pid, name, m.t); answer(); }
  else if (m.k === 'leave') { G.seen.delete(m.pid); e.leave(m.pid); if (m.pid === G.s.own) e.give(e.heir(here) || me.pid, me.name); answer(); }
  else if (m.k === 'bid') { if (!e.bid(t, m.lot, m.amount)) publish(); }
  else if (m.k === 'pass') { if (!e.pass(t, m.lot)) publish(); }
  else if (m.k === 'unpass') { if (!e.unpass(t, m.lot)) publish(); }
  else if (m.k === 'keep') { if (!e.keep(t, m.ids)) publish(); }
  else if (m.k === 'ready') { if (!e.ready(t, !!m.v, m.ids)) publish(); }
  else if (m.k === 'match') { if (!e.match(t, m.lot, m.step, m.v)) publish(); }
  else if (m.k === 'say' && String(m.x || '').trim()) e.say(name, t, m.x);
  else if (m.k === 'ctl' && m.pid === G.s.own) run(m.op, m.x);
}
function fromHost(m) {   // everything said to the room
  if (m.k === 'probe') { if (m.id === G.probe) G.echo = Date.now(); else if (G.host) answer(); return; }
  if (!Number.isFinite(m.term) || typeof m.hid !== 'string' || !m.s) return;
  if (G.host && m.hid === G.hid) { G.mine = Date.now(); return; }   // hearing ourselves proves the connection works
  const newer = m.term - G.term || (m.hid === G.hid ? 0 : m.hid > G.hid ? 1 : -1);
  if (G.host) {   // someone took over while this page was away
    if (newer > 0) { const net = G.net, code = G.code; net.host(false); net.bridge(false); store.del('game'); store.set('room', code); G = roomOf(code, { net, up: Date.now(), s: G.s }); if (!m.srv) toast('Another player is now running the auction'); fromHost(m); hello(true); }
    return;
  }
  if (newer < 0 || !newer && m.seq <= G.seq) return;
  G.heard = Date.now(); G.gone = m.gone; G.back = null; G.crew = m.crew || []; G.hn = String(m.hn || '').slice(0, 20); G.hp = m.hp; G.aw = m.srv ? m.aw || [] : null; G.srv = !!m.srv; G.hrl = m.rl; G.net.bridge(!!m.srv && [].concat(m.br).includes(me.pid) && G.net.relay); if (m.v > VER && !G.old) { G.old = true; toast('There is a newer version of the game. Refresh this page.'); }
  if (newer) { G.term = m.term; G.hid = m.hid; G.pingAt = 0; if (m.k !== 'full') { G.seq = 0; return hello(); } }
  G.seq = m.seq;
  if (m.own !== G.own) {
    if (G.own && m.own === me.pid) toast('You are now the host. You can pause and end the auction.');
    G.own = m.own; if (m.own !== me.pid && savedGame()?.state.code === G.code) store.del('game');
  }
  if (m.k === 'full') G.s = m.s;
  else {
    const s = G.s, last = s?.log.at(-1)?.id || 0, fresh = (m.log || []).filter(l => l.id > last);
    if (!s || m.ol !== s.order.length || m.k === 'now' && m.s.res !== s.res) return hello();
    if (fresh.length && fresh[0].id > last + 1) hello();
    Object.assign(s, m.s); s.own = m.own; s.log = [...s.log, ...fresh].slice(-80); s.nlog = s.log.at(-1)?.id || 0;
  }
  timeAt = Date.now() + m.s.left; status(); draw();
}
function join(code, back) {   // back: this browser's saved copy, used if nobody else is running the room
  leaveGame(true);
  G = roomOf(code, { back }); view = 'room'; drawn = {}; location.hash = code;
  store.set('room', code); G.net = link(code); awake(); render();
}
let nask = 0;
function ask(k, x) { G?.net?.toHost({ k, id: me.pid + nask++ + tabId, pid: me.pid, sid: me.sid, name: me.name, rl: G.net.relay ? 1 : 0, mq: G.net.mq ? 1 : 0, ...x }); }
function hello(now) { const t = Date.now(); if (now || t - (G.helloAt || 0) > 1200) { G.helloAt = t; ask('hello'); } }
function probe() { G.probe = rid(8); G.probeAt = Date.now(); G.net.toRoom({ k: 'probe', id: G.probe }); }
function takeOver() {
  const s = G.s, was = G.hn, running = [...RUNS, 'gap'].includes(s.phase);
  host(G.code, s, false, { net: G.net, term: G.term, note: `The host${was ? ` (${was})` : ''} lost connection. The auction goes on in a few seconds.` });
  if (running) G.goAt = Date.now() + RESUME;
}
let tickAt = Date.now();
function tick() {
  const t = Date.now(), gap = t - tickAt; if (gap < 150) return; tickAt = t;
  if (!G) return;
  const s = G.s, slept = gap > 3000;
  if (G.host) {
    if (slept && RUNS.includes(s.phase)) G.eng.end += gap;   // the page was asleep: the clock didn't run for anyone
    if (slept) G.net?.wake();
    if (!G.solo) {
      if (slept) G.mine = t;
      const cut = !online || t - Math.max(G.mine || 0, G.born) > 4500;
      if (cut) G.offAt ||= t; else G.offAt = 0;
      if (cut && RUNS.includes(s.phase) && (online || t - G.offAt > 2500)) { G.lost = true; G.eng.pause('The host lost connection. Auction paused.'); }
      if (!cut && G.lost) { G.lost = false; if (s.phase === 'paused') G.goAt = t + 3000; }
      if (s.own !== me.pid && !cut && t - Math.max(G.born, G.seen.get(s.own) || 0) > HOSTGONE) G.eng.give(G.eng.heir(here) || me.pid, me.name);
      if (G.goAt && t > G.goAt) { G.goAt = 0; G.eng.resume(); }
      if (t - (G.beatAt || 0) > BEAT) publish();
      if (G.net.relay && !slept && t - (G.offAsk || 0) > 1500) { G.offAsk = t; G.net.offer({ pid: me.pid, sid: me.sid, term: G.term, go: G.goAt ? Math.max(1, G.goAt - t) : 0, s: { ...s, left: G.eng.left() } }); }   // the server runs it from here
    }
    G.eng.tick(); if (t - G.saved > 4000) { G.saved = t; save(); }
    return;
  }
  if (slept) { G.heard = G.up = t; G.net.wake(); hello(true); }
  if (pend && t - pend.at > 5000) { pend = null; toast('Your internet is slow. The bid did not get through, so try again.'); draw(); }
  else if (pend && t - pend.sent > 500) { pend.sent = t; ask('bid', { lot: pend.lot, amount: pend.amount, id: pend.id }); }
  if (told && t - told.at > 4000) told = null; else if (told && t - told.sent > 600) { told.sent = t; ask(told.k, { ...told.x, id: told.id }); }
  if (boss() && t - (G.saved || 0) > 4000) { G.saved = t; save(); }
  if (!online) { G.up = 0; status(); return; }
  if (t - (G.pingAt || 0) > 2500) { G.pingAt = t; ask('ping'); status(); }
  const quiet = t - Math.max(G.heard || 0, G.up || 0);
  if (!s) {   // nobody has answered yet
    if (quiet > 1500) hello();
    if (G.back && quiet > 700 && !G.probe) probe();
    if (G.back && G.probe && G.echo && quiet > 3000) host(G.code, G.back.state, false, { net: G.net, term: G.back.term });
    return;
  }
  if (quiet > 3500) hello();
  // Whose turn it is to take over: the host's list of connected players, then anyone else with a team
  const line = [...new Set([...G.crew, ...Object.values(s.teams).map(m => m.pid).filter(Boolean)])], turn = line.indexOf(me.pid);
  // The auction is in a browser that can't reach the server: hand it over for them, so the room is one again
  if (!G.srv && !G.hrl && G.hp && G.net.relay && turn >= 0 && quiet < 2500 && t - (G.offAsk ||= t) > 1500 + turn * 1500) { G.offAsk = t; G.net.offer({ pid: me.pid, sid: me.sid, term: G.term, go: s.phase === 'paused' ? 1500 : 0, s: { ...s, left: leftMs() } }); }
  if (turn < 0 || s.phase === 'end') return;
  const due = (G.gone === 2 ? 1500 : G.gone ? GONE : SILENT) + turn * TURN;   // sooner when the host said its page was being closed or hidden
  if (quiet > due - 3000 && t - (G.probeAt || 0) > 3000) probe();
  if (quiet > due && t - (G.echo || 0) < 4000) takeOver();   // the echo proves our own connection works
}
// Browsers slow timers down in a background tab, but not inside a worker, so the auction keeps time either way.
const tabId = rid(4);
setInterval(tick, 200);
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),200)'], { type: 'text/javascript' }))); w.onmessage = tick; w.onerror = e => e.preventDefault(); } catch {}
let lock = null;
async function awake() { try { if (G && !document.hidden && navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch {} }   // keep the screen on during an auction
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G?.host && PHONE) { publish(); save(); } } else { tick(); awake(); draw(); } });
addEventListener('pagehide', () => { if (G?.host) { G.gone = 1; publish(); } save(); });
addEventListener('online', () => G?.net?.wake()); addEventListener('focus', tick);
addEventListener('pointerdown', () => { if (G?.net && !G.net.relay) G.net.wake(); });   // the server lets go of pages nobody has touched for a long time
addEventListener('pageshow', () => { if (G?.host) G.gone = 0; });

function act(k, x = {}) {
  if (!G) return;
  if (!G.host) { if (!G.net?.ready) return toast('Not connected yet'); if (['keep', 'ready', 'match'].includes(k)) { told = { k, x, id: rid(8), at: Date.now(), sent: Date.now() }; return ask(k, { ...x, id: told.id }); } return ask(k, x); }
  if (k === 'sit') G.eng.sit(me.pid, me.name || 'Host', x.t); else if (k === 'bid') G.eng.bid(mine(), x.lot, x.amount); else if (k === 'pass') G.eng.pass(mine(), x.lot); else if (k === 'unpass') G.eng.unpass(mine(), x.lot); else if (k === 'keep') G.eng.keep(mine(), x.ids); else if (k === 'ready') G.eng.ready(mine(), x.v, x.ids); else if (k === 'match') G.eng.match(mine(), x.lot, x.step, x.v); else if (k === 'say') G.eng.say(me.name || 'Host', mine(), x.x); else if (k === 'leave') G.eng.leave(me.pid);
}
function leaveGame(keep) {
  if (!G) return;
  if (!G.host && !keep) ask('leave');
  if (G.host && !G.solo && !keep && boss()) { const p = G.eng.heir(here); if (p) { G.gone = 2; G.eng.give(p); publish(true); } }
  save(); G.net?.close(); G = null; online = 0; pend = told = picks = null; lock?.release?.().catch(() => {}); lock = null; status();
}
let drawT = 0, drewAt = 0;
const draw = () => { drawT ||= setTimeout(() => { drawT = 0; drewAt = Date.now(); render(); }, Date.now() - drewAt > 40 ? 0 : 20); };   // at once, but a burst of changes is drawn together

/* ---------- pieces of the page: each is redrawn only when its html changes ---------- */
function put(id, html) { if (drawn[id] === html) return false; const e = document.getElementById(id); if (!e) return false; drawn[id] = html; morph(e, html); return true; }
// Changes only what is different, so photos don't flash, lists don't jump and a button isn't swapped out under a finger.
function morph(el, html) { const t = document.createElement('template'); t.innerHTML = html; kids(el, t.content); }
function kids(a, b) {
  let o = a.firstChild;
  for (let n = b.firstChild, nx; n; n = nx) {
    nx = n.nextSibling;
    const key = n.dataset?.k;
    if (key) { let m = o; while (m && m.dataset?.k !== key) m = m.nextSibling; if (m && m !== o) a.insertBefore(m, o); if (m) o = m; }
    if (o && o.nodeName === n.nodeName && o.dataset?.k === key) { same(o, n); o = o.nextSibling; } else a.insertBefore(n, o);
  }
  while (o) { const x = o.nextSibling; o.remove(); o = x; }
}
function same(a, b) {
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  if (a.dataset.live !== undefined || a === document.activeElement && a.nodeName === 'SELECT') return;   // drawn by clock(), or being used
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  kids(a, b);
  if (a.nodeName === 'SELECT') a.value = b.value;
}
const leftMs = () => !G?.s ? 0 : G.host ? G.eng?.left() ?? G.s.left : RUNS.includes(G.s.phase) ? Math.max(0, timeAt - Date.now()) : G.s.left;
const rules = () => G.host ? G.eng : Object.assign(Object.create(Auction.prototype), { P: PLAYERS, s: G.s });
const row = (i, right, sub) => { const p = PLAYERS[i]; return `<div class="pl" data-k="p${i}">${photo(i)}<div class="i"><b>${esc(p[0])}</b><small>${sub ?? `${ROLE[p[2]]}, ${land(p)}`}</small></div><div class="v">${right}</div></div>`; };

const nameField = () => `<label for="nm">Your name<input id="nm" maxlength="20" autocomplete="nickname" value="${esc(me.name)}" placeholder="Name shown to others"></label>`;
// Every name, counted, under its section. Open on wide screens, tap to open on phones.
const names = () => Object.entries(CATS).map(([k, v]) => { const l = PLAYERS.filter(p => catOf(p) === k); return `<details ${innerWidth > 860 ? 'open' : ''}><summary>${v}<b>${l.length}</b></summary><ol>${l.map(p => `<li>${esc(p[0])}${p[1] === 'IND' ? '' : ' <span class="os">OS</span>'}</li>`).join('')}</ol></details>`; }).join('');
function home() {
  const saved = savedGame(), can = saved && saved.state && saved.state.phase !== 'end', want = /^#[A-Z0-9]{6}$/.test(location.hash) ? location.hash.slice(1) : '';
  const wall = PLAYERS.map((p, i) => i).filter(i => hasPhoto(i)).slice(0, 16);
  app.innerHTML = `<section class="hero"><div><h1>Build your squad. Win the auction.</h1>
  <p>Ten teams, ₹120 crore each, and ${PLAYERS.length} players. Play against the computer, or share a room code with friends.</p>
  <div class="forms">${nameField()}
  ${can ? `<button class="go" data-do="continue">Continue your saved auction${saved.solo ? '' : ` (room ${esc(saved.state.code)})`}</button>` : ''}
  <div class="row"><button class="${can || want ? '' : 'go'}" data-do="solo">Play the computer</button>${NONET ? '' : '<button data-do="create">Create a room</button>'}</div>
  ${NONET ? '<p>Rooms with friends work once the game is on its own web address. Here you can play the computer.</p>' : `<form class="row" id="jf"><label for="code">Room code<input id="code" maxlength="6" autocapitalize="characters" autocomplete="off" value="${esc(want)}" placeholder="6 letters or digits"></label><button class="${want ? 'go' : ''}">Join room</button></form>`}</div></div>
  <div class="wall">${wall.map(i => photo(i, '')).join('')}</div></section>
  <section class="sec"><h2>Player names by section</h2><div class="names">${names()}</div></section>
  <section class="sec"><h2>Search all ${PLAYERS.length} players</h2>${filters('h')}<div id="pool" class="grid"></div></section>`;
  drawn = {}; pool('pool');
}
const pick = (id, label, v, opts) => `<select id="${id}" aria-label="${label}">${opts.map(([k, t]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
const cats = () => `<div class="cats">${Object.entries(CATS).map(([k, v]) => `<button data-cat="${k}" aria-pressed="${F.r === k}">${v}<small data-n="${k}"></small></button>`).join('')}</div>`;
const filters = () => `${cats()}<div class="filters"><input id="fq" type="search" placeholder="Search players" aria-label="Search players" value="${esc(F.q)}">${view === 'home' ? '' : pick('fp', 'Phase', F.p, [['', 'All phases'], ...PHASES.map(([n], i) => [String(i + 1), `${i + 1}. ${n}`])])}${view === 'home' ? pick('ft', 'Team', F.t, [['', 'All 2027 teams'], ...Object.keys(TEAMS).map(t => [t, TEAMS[t][0]]), ['-', 'Without a team']]) : ''}${pick('fs', 'Order', F.s, [['', 'Auction order'], ['b', 'Highest base price first']])}</div>`;
// The player being bid on, and who follows (only used to load the next photo early). Unsold players return at the start of phase 5.
const current = () => ['bid', 'paused', 'rtm'].includes(G.s.phase) && G.s.order.length ? G.s.order[G.s.at] : -1;
function upcoming(n) {
  const s = G.s, l = s.order.slice(s.at + 1), k = s.acc >= 0 ? -1 : l.findIndex(i => phaseOf(PLAYERS[i][5]) === 5);
  if (s.acc < 0) l.splice(k < 0 ? l.length : k, 0, ...[...s.unsold].sort((a, b) => a - b));
  return l.slice(0, n);
}
// Who is connected, shown under the player card
const people = () => `<ul class="who2" aria-label="Players">${Object.keys(TEAMS).filter(t => G.s.teams[t].pid).map(t => { const m = G.s.teams[t], on = here(m.pid); return `<li class="${on ? 'on' : 'off'}" data-k="w${t}" style="${teamVars(t)}">${tm(t)}<span>${esc(m.name)}</span><small>${m.pid === chief() ? '<b class="hosttag">Host</b> ' : ''}${on ? 'Online' : 'Reconnecting…'}</small></li>`; }).join('')}</ul>`;
const limits = (t, r) => { const m = G.s.teams[t], R = r.rule, li = (n, v, x) => `<li><small>${n}</small><b>${v}</b>${x ? `<small>${x}</small>` : ''}</li>`; return `<ul class="stats lim">${li('Purse', money(m.purse), `Limit ${money(Math.max(0, r.maxBid(t)))}`)}${li('Squad', `${m.sq.length}/${R.max}`, `Min ${R.min}`)}${li('Overseas', `${r.overseas(t)}/${R.os}`, `Max ${R.os}`)}${li('Keepers', r.keepers(t), `Min ${R.wk}`)}</ul>${r.needs(t).roles ? `<p class="still">Must still buy: <b>${r.gaps(r.needs(t).gap)}</b></p>` : ''}`; };
function nowNext() {
  if (!G.s.order.length) return ''; const c = current(), r = (i, t) => row(i, money(PLAYERS[i][4]), `<span class="now">${t}</span> ${ROLE[PLAYERS[i][2]]}, ${land(PLAYERS[i])}`);
  return c >= 0 ? `<div class="nn">${r(c, 'Bidding now')}</div>` : '';
}
function pool(id) {
  const s = view === 'room' && G?.s && G.s.phase !== 'lobby' ? G.s : null, un = new Set(s?.unsold), q = F.q.toLowerCase();
  // In a room, sold players leave this list (they are in Squads). Unsold ones stay, because they come back.
  const ids = s && s.order.length ? [...new Set([...s.order.slice(Math.max(0, s.at)), ...s.order, ...s.unsold])].filter(i => !s.sold[i]) : PLAYERS.map((_, i) => i);
  document.querySelectorAll('[data-n]:is(small)').forEach(e => { const n = ids.filter(i => catOf(PLAYERS[i]) === e.dataset.n).length; e.textContent = s ? `${n} left` : count(n); });
  if (F.s) ids.sort((a, b) => PLAYERS[b][4] - PLAYERS[a][4]);
  const groups = { B: [], F: [], A: [], W: [] };
  for (const i of ids) {
    const p = PLAYERS[i], st = un.has(i) ? 'un' : 'up', ph = s && s.acc >= 0 && s.order.lastIndexOf(i) >= s.acc ? 5 : phaseOf(p[5]);
    if (q && !p[0].toLowerCase().includes(q) || F.r && catOf(p) !== F.r || F.p && ph !== +F.p) continue;
    if (F.t && (F.t === '-' ? p[6] : p[6] !== F.t)) continue;
    groups[catOf(p)].push(row(i, s && i === current() ? '<span class="now">Bidding now</span>' : st === 'un' ? 'Unsold' : money(p[4]), `${p[2] === 'F' || p[2] === 'S' ? ROLE[p[2]] + ', ' : ''}${land(p)}`));
  }
  put(id, Object.entries(groups).filter(([, l]) => l.length).map(([k, l]) => `<h3 class="cat" data-k="c${k}">${CATS[k]}<small>${s ? `${l.length} left` : count(l.length)}</small></h3>${l.join('')}`).join('') || '<p>No players match. Try a different search or filter.</p>');
}
const teamVars = t => `--c:${TEAMS[t][1]};--i:${TEAMS[t][2]}`;
const owner = t => { const m = G.s.teams[t]; return m.pid ? esc(m.name) + (m.pid === me.pid ? ' (you)' : '') + (G.s.phase === 'end' || here(m.pid) ? '' : ', reconnecting') : m.bot ? 'Computer' : 'No player'; };
const wanting = t => { const n = rules().needs(t); return n.all ? `${G.s.phase === 'end' ? 'Incomplete squad: needed' : 'Still needs'} ${count(n.all).replace(' ', ' more ')}${n.roles ? `, including ${rules().gaps(n.gap)}` : ''}` : ''; };
// What a team has against the targets used for the balance score
const ROLES = { batters: 'Batsmen', 'all-rounders': 'All-rounders', 'fast bowlers': 'Fast bowlers', spinners: 'Spinners', wicketkeepers: 'Keepers' };
const roleList = t => `<span class="roles">${Rank.roles(PLAYERS, G.s.teams[t].sq.map(x => x[0])).map(([n, have, want]) => `<span class="${have >= want ? 'ok' : ''}">${ROLES[n]}<b>${have}/${want}</b></span>`).join('')}</span>`;
const ROLENOTE = '<p class="how">Every team must fill these roles, with 18 to 25 players in all. Keepers also count as batsmen.</p>';
// One card for each team. A tap opens the team's players.
// The end of the auction: which team is best, and why
const andList = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || '', cap = x => x && x[0].toUpperCase() + x.slice(1);
const ranking = () => Rank.rank(PLAYERS, G.s.teams, rules().rule);
const why = r => [r.top.length ? cap(andList(r.top)) + '.' : '', r.full ? r.lack.length ? `Could use more ${andList(r.lack.slice(0, 2))}.` : 'Every role is covered.' : `Needs ${wanting(r.t).replace(/^.*?needed /, '')}.`].filter(Boolean).join(' ');
const rated = (n, l) => l.length ? `<h4>${n}</h4><ul class="rated">${l.map(i => { const p = PLAYERS[i]; return `<li><span>${esc(p[0])}<small>${ROLE[p[2]]}${p[1] === 'IND' ? '' : ', OS'}</small></span><b>${Rank.form(p)}${Rank.rough(p) ? '*' : ''}</b></li>`; }).join('')}</ul>` : '';
function ranks() {
  const l = ranking(); if (!l.length) return '';
  const w = l[0], bar = (n, v) => `<li><small>${n}</small><span class="tb"><i style="width:${Math.round(v)}%"></i></span><b>${Math.round(v)}</b></li>`;
  return `<section class="ranks" data-k="ranks"><div class="card best" style="${teamVars(w.t)}">${crest(w.t)}<div><small>${w.full ? 'Best team of the auction' : 'Strongest so far, but no team has a full squad'}</small><h2>${TEAMS[w.t][0]}</h2><p>${owner(w.t)}</p></div></div><h3>Team ranking</h3>
  <ol>${l.map((r, i) => `<li class="card" data-k="k${r.t}"><details><summary><b class="no">${i + 1}</b>${tm(r.t)}<span class="i"><b>${TEAMS[r.t][0]}${G.s.teams[r.t].pid ? `, ${owner(r.t)}` : ''}</b><small>${why(r)}</small></span><b class="pts">${r.score.toFixed(1)}</b>${roleList(r.t)}</summary><ul class="parts">${bar('Best eleven', r.eleven)}${bar('Balance', r.balance)}${bar('Bench', r.bench)}</ul><p class="bn">Bench: ${r.depts.map(([n, v]) => `${n} ${Math.round(v)}`).join(', ')}</p>${rated('Best eleven', r.xi)}${rated('Bench', r.rest)}</details></li>`).join('')}</ol>
  <p class="how">Tap a team to see its players’ ratings. Score out of 100: best eleven 65%, balance of roles 20%, bench 15%. The eleven has at most 4 overseas players. The bench is the average of four departments outside the eleven: top 2 batsmen, 3 bowlers, 1 all-rounder and 1 keeper. A missing backup counts as 0. Teams that miss a required role or have under 18 players rank below the others. Keepers also count as batsmen in the role counts. Player ratings are our own estimates from T20 records, so treat them as a guide. * means too few matches, so the rating comes mostly from the player’s price.</p></section>`;
}
function squads() {
  const s = G.s, r = rules(), my = mine();
  return `<div class="tcards">${Object.keys(TEAMS).filter(t => s.teams[t].pid || s.teams[t].bot || s.teams[t].sq.length).sort((a, b) => (b === my) - (a === my)).map(t => {
    const m = s.teams[t], n = m.sq.length;
    return `<button class="sq tcard ${t === my ? 'me' : ''}" data-k="${t}" data-t="${t}" data-do="team" data-team="${t}" aria-haspopup="dialog" style="${teamVars(t)}">${crest(t)}<span class="tn"><b>${TEAMS[t][0]}</b><small>${owner(t)}</small></span><span class="tb"><i style="width:${n / r.rule.max * 100}%"></i></span><span class="ts"><span><b>${n}/${r.rule.max}</b>Players</span><span><b>${r.overseas(t)}/${r.rule.os}</b>Overseas</span><span><b>${money(m.purse)}</b>Left</span></span>${roleList(t)}</button>`;
  }).join('')}</div>${ROLENOTE}`;
}
// The open team's players. It covers only the squads side on computers, so bidding goes on; on phones it has its own Bid button.
function teamPop() {
  const e = $('#tm'), t = openTm, on = !!(t && view === 'room' && G?.s && G.s.phase !== 'lobby');
  if (e.hidden !== !on) e.hidden = $('#tmback').hidden = !on;
  if (!on) { openTm = ''; return; }
  const s = G.s, m = s.teams[t], r = rules(), my = mine(), need = wanting(t), cur = current(), why = my && cur >= 0 ? r.blocked(my) : 'x';
  put('tm', `<header style="${teamVars(t)}">${crest(t)}<div><h2>${TEAMS[t][0]}</h2><p>${owner(t)}</p></div><button data-do="shut" aria-label="Close">✕</button></header>
  <ul class="stats"><li><small>Players</small><b>${m.sq.length}/${r.rule.max}</b></li><li><small>Overseas</small><b>${r.overseas(t)}/${r.rule.os}</b></li><li><small>Keepers</small><b>${r.keepers(t)}</b></li><li><small>Purse left</small><b>${money(m.purse)}</b></li></ul>
  <div class="tmb" id="tmb">${roleList(t)}${need ? `<p class="${s.phase === 'end' ? 'warn' : 'need'}">${need}</p>` : ''}${s.cfg.rtm && s.order.length && s.phase !== 'end' ? `<p class="need" data-k="cards">Right to Match cards left: ${r.cards(t)}</p>` : ''}${m.sq.length ? SQUAD.map(k => { const l = m.sq.filter(([i]) => catOf(PLAYERS[i]) === k); return l.length ? `<h4 data-k="h${k}">${CATS[k]}<small>${l.length}</small></h4>${l.map(([i, a, h]) => row(i, money(a), `${k === 'F' ? ROLE[PLAYERS[i][2]] + ', ' : ''}${land(PLAYERS[i])}${h ? `<span class="kt">${h === 'R' ? 'Retained' : 'Right to Match'}</span>` : ''}`)).join('')}` : ''; }).join('') : '<p class="none">No players yet.</p>'}</div>
  <footer>${cur >= 0 && my ? `<button class="go popbid" data-k="popbid" data-do="bid" data-lot="${s.at}" data-amt="${r.asking()}" ${why || pend ? 'disabled' : ''}>${esc(PLAYERS[cur][0])}: ${why || (pend ? 'You have the highest bid' : `Bid ${money(r.asking())}`)}</button>` : ''}${!my && open(t) && s.phase !== 'end' ? `<button data-k="take" data-sit="${t}">Take over</button>` : ''}${m.sq.length ? `<button data-k="save" data-do="savesq" data-team="${t}">Save</button><button data-k="share" data-do="sharesq" data-team="${t}">Share</button>` : ''}</footer>`);
}
/* ---------- one team's squad as a picture or as text, to save or share ---------- */
const groupsOf = t => SQUAD.map(k => [CATS[k], G.s.teams[t].sq.filter(([i]) => catOf(PLAYERS[i]) === k)]).filter(([, l]) => l.length);
const squadText = t => `${TEAMS[t][0]} (${money(G.s.teams[t].purse)} left)\n` + groupsOf(t).map(([n, l]) => ` ${n}\n` + l.map(([i, a]) => `  ${PLAYERS[i][0]}, ${money(a)}`).join('\n')).join('\n');
function squadPicture(t) {
  const m = G.s.teams[t], g = groupsOf(t), R = rules(), W = 1080, P = 56, H = 330 + g.reduce((h, [, l]) => h + 88 + l.length * 60, 0) + 70;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), font = (w, n) => x.font = `${w} ${n}px Inter, system-ui, sans-serif`;
  const put = (s, X, Y, color, right, max) => { x.fillStyle = color; x.textAlign = right ? 'right' : 'left'; max ? x.fillText(s, X, Y, max) : x.fillText(s, X, Y); };
  x.fillStyle = '#0b0b0c'; x.fillRect(0, 0, W, H); x.fillStyle = TEAMS[t][1]; x.fillRect(0, 0, W, 170);
  font(800, 68); put(TEAMS[t][0], P, 88, TEAMS[t][2], false, 640); font(500, 32); put(m.pid ? m.name : m.bot ? 'Computer' : '', P, 138, TEAMS[t][2], false, 640); font(800, 56); put(t, W - P, 106, TEAMS[t][2], true);
  font(600, 34); put(`${count(m.sq.length)}, ${R.overseas(t)} overseas`, P, 236, '#f6f6f7'); put(`${money(m.purse)} left`, W - P, 236, '#0ccb57', true);
  let y = 290;
  for (const [n, l] of g) {
    font(700, 30); put(`${n} (${l.length})`, P, y + 30, '#ffa114'); y += 88;
    for (const [i, a] of l) { const p = PLAYERS[i]; font(600, 34); put(p[0] + (p[1] === 'IND' ? '' : ' (OS)'), P, y, '#f6f6f7', false, 700); put(money(a), W - P, y, '#f6f6f7', true); x.fillStyle = '#26262a'; x.fillRect(P, y + 18, W - 2 * P, 2); y += 60; }
  }
  font(500, 26); put('Gavel XI auction game', P, H - 36, '#9a9aa2'); return c;
}
// Made in one step, because phones only allow sharing straight after a tap
function squadFile(t) {
  const u = squadPicture(t).toDataURL('image/png'), b = Uint8Array.from(atob(u.split(',')[1]), c => c.charCodeAt());
  return new File([b], `${TEAMS[t][0]}-squad.png`, { type: 'image/png' });
}
let picUrl = '';
function logs() {
  const P = i => `<b>${esc(PLAYERS[i]?.[0])}</b>`, T = t => TEAMS[t] ? tm(t) : '';
  return `<ol class="log">${G.s.log.filter(l => l.k !== 'set' && l.k !== 'phase').reverse().map(l => `<li class="${esc(l.k)}" data-k="l${+l.id}">${({ join: () => `<b>${esc(l.n)}</b> took ${T(l.t)}`, leave: () => `${esc(l.n)} left ${T(l.t)}`, note: () => esc(l.x), bid: () => `${T(l.t)} bid <b>${money(+l.a)}</b>`, sold: () => `<div class="scard" style="${TEAMS[l.t] ? teamVars(l.t) : ''}">${PLAYERS[l.p] ? photo(l.p) : ''}<div>${P(l.p)}<br>${T(l.t)} ${esc(TEAMS[l.t]?.[0])} for <em>${money(+l.a)}</em></div><span class="rb">${l.m ? 'Matched' : 'Sold'}</span></div>`, keep: () => l.p?.length ? `${T(l.t)} retained ${l.p.map(P).join(', ')} for <b>${money(+l.a)}</b>. ${+l.c} Right to Match card${l.c === 1 ? '' : 's'} left` : `${T(l.t)} retained nobody. ${+l.c} Right to Match cards left`, match: () => `${T(l.t)} used Right to Match for ${P(l.p)} at <b>${money(+l.a)}</b>`, raise: () => `${T(l.t)} raised to <b>${money(+l.a)}</b> for ${P(l.p)}`, pass: () => `${T(l.t)} skipped ${P(l.p)}`, unsold: () => `${P(l.p)} went unsold`, chat: () => `${T(l.t)} <b>${esc(l.n)}:</b> ${esc(l.x)}` }[l.k] || (() => ''))()}</li>`).join('')}</ol>`;
}
function top() {
  const l = Object.entries(G.s.sold).filter(x => x[1][2] !== 'R').sort((a, b) => b[1][1] - a[1][1]).slice(0, 20);
  return l.length ? `<h3 class="cat">Most expensive buys</h3>${l.map(([i, [t, a]]) => row(i, `${money(a)}<br>${tm(t)}`)).join('')}` : '<p>Nobody has been sold yet.</p>';
}

const timers = c => TIMERS.includes(c.timer) ? TIMERS : [...TIMERS, c.timer];
const LATE = 'Each bid restarts the timer, but a bid in the last 3 seconds adds 5 seconds instead. Uncapped players always get 5 seconds, and a bid in the last 2 seconds adds 2.';
const KEEPS = `Before the auction, each team can retain up to ${KEEP.max} of its 2026 players. Each place not used gives a Right to Match card.`;
function lobby() {
  const s = G.s, my = mine();
  if (!$('#lob')) { app.innerHTML = '<div id="lob"><div id="lhead"></div><div id="lteams" class="teams"></div><div id="lset"></div><div class="side card sec"><div id="llog" class="pane" style="height:auto;max-height:260px"></div><form class="chat" id="cf"><input id="ct" maxlength="200" placeholder="Say something" aria-label="Chat message"><button>Send</button></form></div></div>'; drawn = {}; }
  put('lhead', `<h1>${my ? `You are ${TEAMS[my][0]}` : 'Choose your team'}</h1><p>${G.solo ? 'The computer runs every other team.' : `Share the code <b>${esc(G.code)}</b> with friends. ${boss() ? 'You start the auction when everyone is in.' : 'The host starts the auction.'}`}</p>`);
  put('lteams', Object.keys(TEAMS).map(t => { const m = s.teams[t]; return `<button class="team ${t === my ? 'me' : ''}" data-sit="${t}" ${t !== my && !open(t) ? 'disabled' : ''}>${tm(t)}<b class="big">${TEAMS[t][0]}</b><small>${m.pid ? esc(m.name) + (here(m.pid) ? '' : ', reconnecting') + (m.pid === chief() ? ' <b class="hosttag">Host</b>' : '') : 'Free'}</small></button>`; }).join(''));
  const c = s.cfg, mins = { full: 'about 1¾ hours', medium: 'about 1½ hours', quick: 'about 1¼ hours' };
  put('lset', boss() ? `<div class="sec row" style="max-width:980px"><label for="cm">Length<select id="cm">${Object.entries(MODES).map(([k, m]) => `<option value="${k}" ${c.mode === k ? 'selected' : ''}>${m.label}: ${k === 'full' ? PLAYERS.length : 'about ' + m.lots} players, ${mins[k]}</option>`).join('')}</select></label><label for="cs">Timer<select id="cs">${timers(c).map(n => `<option ${c.timer === n ? 'selected' : ''} value="${n}">${n} seconds</option>`).join('')}</select></label>${G.solo ? '' : `<label for="cb">Empty teams<select id="cb"><option value="1" ${c.bots ? 'selected' : ''}>Played by the computer</option><option value="" ${c.bots ? '' : 'selected'}>Left out</option></select></label>`}<label for="cr">Retentions and Right to Match<select id="cr"><option value="1" ${c.rtm ? 'selected' : ''}>On, IPL mega auction rules</option><option value="" ${c.rtm ? '' : 'selected'}>Off, everyone in the auction</option></select></label></div>${c.rtm ? `<p>${KEEPS}</p>` : ''}<p>Squads need ${MODES[c.mode].min} to ${MODES[c.mode].max} players, with at least ${MODES[c.mode].wk} wicketkeepers and at most ${MODES[c.mode].os} from overseas. ${LATE} Phase 5 runs at double speed and brings back unsold players.</p><button class="go" data-do="start" ${my ? '' : 'disabled'} style="font-size:20px;min-height:56px">Start the auction</button>` : `<p>${MODES[c.mode].label}, ${c.timer}-second timer. ${c.rtm ? KEEPS + ' ' : ''}Squads need ${MODES[c.mode].min} to ${MODES[c.mode].max} players, with at least ${MODES[c.mode].wk} wicketkeepers and at most ${MODES[c.mode].os} from overseas.</p>`);
  put('llog', logs());
}
let party = -1;
function celebrate(lot) {
  if (party === lot) return; party = lot;
  const c = ['#ffa114', '#0ccb57', '#3cc4e6', '#e0c23a', '#b06a2c'];
  $('#fx').innerHTML = Array.from({ length: innerWidth < 700 ? 36 : 90 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${c[i % 5]};--x:${Math.random() * 160 - 80}px;animation-delay:${(Math.random() * .5).toFixed(2)}s${i % 3 ? '' : ';border-radius:50%;height:10px'}"></i>`).join('');
  setTimeout(() => { if (party === lot) $('#fx').innerHTML = ''; }, 2800);
}
// Someone without a team can take one that has no player, also in the middle of an auction
function seats() {
  const l = Object.keys(TEAMS).filter(open);
  return l.length ? `<div class="seats"><p>Choose a team to start bidding:</p>${l.map(t => `<button data-sit="${t}">${tm(t)}${TEAMS[t][0]}</button>`).join('')}</div>` : '<p>Every team has a player, so you are watching.</p>';
}
// A bid on its way to the host: sent again until the host answers, and the player is told how it went
let pend = null;
function answered() {
  const s = G.s; if (!pend) return;
  const mineNow = s.by && s.by === mine(), ask = rules().asking();
  if (pend.lot !== s.at || s.phase !== 'bid') { if (!(s.at === pend.lot && mineNow)) toast(s.phase === 'paused' ? 'Auction paused, so your bid was not counted' : 'Too late, bidding had closed'); }
  else if (mineNow) { /* got it */ }
  else if (ask > pend.amount) toast(`${s.by ? TEAMS[s.by][0] : 'Someone'} was first at ${money(pend.amount)}. Bid ${money(ask)} to go ahead.`);
  else return;
  pend = null;
}
function room() {
  const s = G.s, r = rules(), my = mine(), end = s.phase === 'end';
  if (!end) answered(); else pend = null;
  if (told && (told.k === 'match' ? !s.rtm || s.rtm.step !== told.x.step || s.at !== told.x.lot : s.phase !== 'retain' || told.k === 'ready' && s.rdy.includes(my) === !!told.x.v || told.k === 'keep' && String(s.keep[my] || []) === String(told.x.ids))) told = null;
  const turn = s.phase === 'rtm' && my && r.turn() === my ? `${s.at}-${s.rtm.step}` : ''; if (turn && room.turn !== turn) { openTm = ''; $('#tm').hidden = $('#tmback').hidden = true; if (innerWidth < 861) scrollTo(0, 0); } room.turn = turn;   // it's my decision, so show it
  if (!$('#rm')) {
    app.innerHTML = `<div id="rm"><div id="over"></div><div id="lotc"><div id="lot"></div><div id="who"></div></div><div class="side card"><div class="tabs" role="tablist" id="tabs"></div><div id="nn"></div><div id="flt" style="padding:10px 12px 0"></div><div id="pane" class="pane"></div><form class="chat" id="cf"><input id="ct" maxlength="200" placeholder="Send a message" aria-label="Chat message"><button>Send</button></form></div></div>`;
    drawn = {}; F = { q: '', r: '', t: '', p: '', s: '' };
  }
  put('over', end ? `<h1 style="margin:12px 0">The auction is over</h1><p>${count(Object.values(s.sold).filter(x => x[2] !== 'R').length)} sold, ${s.unsold.length} unsold.</p><p>${boss() && s.unsold.length ? '<button data-do="recall">Bring back the unsold players</button>' : ''} <button data-do="copy">Copy all squads</button></p>${ranks()}<h3>Squads</h3>${squads()}` : '');
  if (end) put('lot', '');
  else if (!s.order.length) keepers();
  else {
    const i = s.order[s.at], p = PLAYERS[i], why = r.blocked(my), out = s.pass || [], mid = pend && my && s.phase === 'bid' && pend.lot === s.at;   // mid: my bid shows at once and looks the same when it counts, so nothing blinks; slow: it is taking long, so say so
    const slow = mid && Date.now() - pend.at > 700, top = mid ? my : s.by;
    if (s.phase === 'gap') {
      if (s.by) celebrate(s.res);
      const was = $('#lot .lot'); if (was) $('#lot').style.minHeight = was.offsetHeight + 'px';   // same height as the player card, so the page doesn't jump
      put('lot', `<section class="card res ${s.by ? '' : 'no'}" data-k="r${s.res}" role="status" ${s.by ? `style="${teamVars(s.by)}"` : ''}><div class="big">${s.by ? 'SOLD!' : 'UNSOLD'}</div>${s.sold[i]?.[2] === 'M' && s.by ? '<p>Right to Match used</p>' : ''}${s.by ? `<b>${money(s.bid)}</b>` : ''}<div class="to">${photo(i, '')}<span>${esc(p[0])}</span>${s.by ? `<span>to</span>${tm(s.by)}<span>${TEAMS[s.by][0]}</span>` : ''}</div></section>`);
    } else put('lot', `<section class="card lot r${p[2]}" data-k="n${s.at}-${s.round}" data-n="${s.at + 1}"><div class="bar" id="bar" data-live><i></i></div><div class="lin">${photo(i, '')}<div class="who">${badge(p)}<h1>${esc(p[0])}</h1><p>${land(p)}</p></div><div class="amt${mid ? ' sending' : ''}"><small>${slow ? 'Sending your bid…' : top ? 'Highest bid' : 'Base price'}</small><div class="big">${money(mid ? pend.amount : s.by ? s.bid : r.base(i))}</div><small class="lead">${top ? `${tm(top)}<span>${esc(s.teams[top].name || TEAMS[top][0])}</span>` : 'No bids yet'}</small></div><div class="sec8" id="clock"><b id="sec" data-live></b><small>${s.phase === 'paused' ? 'paused' : 'sec'}</small></div></div><div class="bid">${s.rtm ? matching(my, r) : my ? `<button class="go" data-do="bid" data-lot="${s.at}" data-amt="${r.asking()}" ${why || mid ? 'disabled' : ''}>${mid ? 'You have the highest bid' : why || `Bid ${money(r.asking())}`}</button><button class="skip" data-do="${out.includes(my) ? 'unpass' : 'pass'}" data-lot="${s.at}" ${s.phase !== 'bid' || top === my ? 'disabled' : ''}>${out.includes(my) ? 'Undo skip' : 'Skip player'}</button>${s.cfg.rtm && p[8] === my && !r.noMatch(my, 0) ? `<p class="mine">${out.includes(my) ? 'You skipped, so you can’t use Right to Match for this player.' : 'Your player in 2026. After the last bid you can use Right to Match.'}</p>` : ''}${limits(my, r)}` : seats()}</div>${out.length ? `<div class="outs" data-k="outs"><b>Skipped this player (${out.length})</b><ul>${out.map(t => `<li>${tm(t)}${TEAMS[t][0]}${s.teams[t].name ? `<small>${esc(s.teams[t].name)}</small>` : ''}</li>`).join('')}</ul></div>` : ''}</section>`);
  }
  put('who', end || G.solo ? '' : people());
  put('tabs', [['log', 'Activity', ''], ['sq', 'Squads', my ? s.teams[my].sq.length : ''], ['pl', 'Players', ''], ['top', 'Top buys', ''], ['set', 'Settings', '']].map(([k, v, n]) => `<button role="tab" id="t-${k}" data-tab="${k}" aria-selected="${tab === k}">${v}${n ? ` <small>${n}</small>` : ''}</button>`).join(''));
  put('nn', tab === 'pl' && !end ? nowNext() : '');
  if (drawn.fltTab !== tab) { drawn.fltTab = tab; $('#flt').innerHTML = tab === 'pl' ? filters() : ''; }   // only on a tab change, so typing in the search box isn't interrupted
  if (tab === 'pl') pool('pane'); else put('pane', tab === 'log' ? logs() : tab === 'sq' ? squads() : tab === 'top' ? top() : settings());
  const nx = end ? -1 : upcoming(1)[0]; if (nx >= 0 && hasPhoto(nx) && room.pre !== nx) { room.pre = nx; new Image().src = PHOTOS.at[PLAYERS[nx][0]]; }   // have the next photo ready
  clock();
}
// An answer on its way to the server, sent again until it shows
let told = null, picks = null;
// Before the auction: each owner ticks the players to retain. What is ticked when the time ends is final.
function keepers() {
  const s = G.s, r = rules(), my = mine(), done = s.rdy.includes(my), off = s.phase !== 'retain';
  if (!picks || picks.t !== my || done) picks = { t: my, ids: [...(s.keep[my] || [])] };
  const ids = picks.ids, cost = my ? r.costs(ids) : [], sum = r.total(ids), in_ = Object.keys(TEAMS).filter(t => s.teams[t].pid);
  const list = my ? r.past(my).sort((a, b) => PLAYERS[b][9] - PLAYERS[a][9] || PLAYERS[b][7] - PLAYERS[a][7]) : [];
  put('lot', `<section class="card lot keep" data-k="keep"><div class="bar" id="bar" data-live><i></i></div><div class="lin"><div class="who"><h1>${my ? 'Retain your players' : 'Teams are retaining players'}</h1><p>${my ? `Up to ${KEEP.max} from ${TEAMS[my][0]}’s 2026 squad: at most ${KEEP.capped} capped and ${KEEP.uncapped} uncapped. Each costs the IPL 2026 price, up to ₹2 Cr more or less for form. Each place you leave gives a Right to Match card.` : 'The auction starts when every team is ready.'}</p></div><div class="sec8" id="clock"><b id="sec" data-live></b><small>${s.phase === 'paused' ? 'paused' : 'sec'}</small></div></div>
  ${my ? `<ul class="stats"><li><small>Retained</small><b>${ids.length}/${KEEP.max}</b></li><li><small>Cost</small><b>${money(sum)}</b></li><li><small>Purse left</small><b>${money(s.teams[my].purse - sum)}</b></li><li><small>Match cards</small><b>${KEEP.max - ids.length}</b></li></ul>
  <div class="klist">${list.map(i => { const p = PLAYERS[i], k = ids.indexOf(i), why = k < 0 ? r.keepWhy(my, [...ids, i]) : ''; return `<button data-k="k${i}" data-do="keep" data-i="${i}" aria-pressed="${k >= 0}" ${done || off || why ? 'disabled' : ''}>${photo(i)}<span><b>${esc(p[0])}</b><small>${ROLE[p[2]]}, ${land(p)}${p[3] ? '' : ', uncapped'}</small></span><em>${money(k >= 0 ? cost[k] : r.costs([...ids, i]).pop())}</em></button>`; }).join('')}</div>
  <div class="kgo"><button class="${done ? '' : 'go'}" data-do="ready" data-v="${done ? '' : 1}" ${off ? 'disabled' : ''}>${done ? 'Change my choice' : ids.length ? `Confirm ${count(ids.length)} for ${money(sum)}` : 'Retain nobody'}</button><p>${in_.map(t => `${tm(t)} ${s.rdy.includes(t) ? 'ready' : 'choosing'}`).join('&ensp;')}</p></div>` : `<div class="kgo">${in_.length < 10 ? seats() : ''}<p>${in_.map(t => `${tm(t)} ${s.rdy.includes(t) ? 'ready' : 'choosing'}`).join('&ensp;')}</p></div>`}</section>`);
}
// After the last bid: the 2026 team may match it, the highest bidder may raise once, and the 2026 team decides again.
function matching(my, r) {
  const s = G.s, { t, step: n, was } = s.rtm, now = r.turn(), T = k => TEAMS[k][0], off = s.phase !== 'rtm' || told?.k === 'match', b = (v, x, c = '') => `<button class="${c}" data-k="m${n}-${v}" data-do="match" data-v="${v}" ${off ? 'disabled' : ''}>${x}</button>`;
  const max = n === 2 && my === now ? r.maxBid(my) : 0, ups = [step(s.bid), 50, 100, 200, 500].filter((x, i, l) => x >= l[0] && l.indexOf(x) === i && s.bid + x <= max);
  return `<div class="rtm" role="status"><b>${my !== now ? '' : n === 2 ? 'Your final raise' : 'Right to Match'}</b><p>${my === now
    ? n === 1 ? `Your 2026 player. Match ${money(s.bid)} to keep them? ${T(s.by)} can then raise once.` : n === 2 ? `${T(t)} matched ${money(s.bid)}. Raise once, or the player goes to them.` : `${T(s.by)} raised from ${money(was)} to ${money(s.bid)}. Match it to keep the player?`
    : n === 1 ? `${T(t)} can use Right to Match at ${money(s.bid)}` : n === 2 ? `${T(t)} matched ${money(s.bid)}. ${T(s.by)} can raise once.` : `${T(s.by)} raised to ${money(s.bid)}. ${T(t)} can match it.`}</p>
    ${my === now ? `<div class="${n === 2 ? 'ups' : ''}">${n === 2 ? ups.map(x => b(s.bid + x, money(s.bid + x), 'go')).join('') + b(0, 'No raise') : b(1, `Match ${money(s.bid)}`, 'go') + b(0, 'No, let them go')}</div>` : ''}</div>${my ? limits(my, r) : ''}`;
}
function settings() {
  const c = G.s.cfg, m = MODES[c.mode], busy = G.s.by || !G.s.order.length || !['bid', 'paused'].includes(G.s.phase);
  return `<p>${!G.s.order.length ? 'Teams are choosing their retained players.' : ''}</p><p ${G.s.order.length ? '' : 'hidden'}>Player ${Math.min(G.s.at + 1, G.s.order.length)} of ${G.s.order.length}</p>${boss() ? `<label for="ht">Bid timer${pick('ht', 'Bid timer', String(c.timer), timers(c).map(n => [String(n), `${n} seconds`]))}</label><p><button data-do="skip" ${busy ? 'disabled' : ''}>Skip the rest of this set</button></p>` : `<p>Bid timer: ${c.timer} seconds. Only the host can change settings.</p>`}<p>${m.label}. Starting purse ${money(c.purse)}. Squads need ${m.min} to ${m.max} players, with at least ${m.wk} wicketkeepers and at most ${m.os} from overseas. ${LATE} Phase 5 runs at double speed.${boss() ? ' A new timer starts from the next player.' : ''}</p>`;
}
function clock() {
  const e = $('#clock'); if (!e || !G?.s) return;
  const ms = leftMs(), t = Math.ceil(ms / 1000), hot = t <= rules().late() / 1000 && RUNS.includes(G.s.phase);
  $('#sec').textContent = t; $('#bar').style.setProperty('--p', Math.min(100, ms / rules().clock() / 10) + '%'); e.style.setProperty('--p', Math.min(100, ms / rules().clock() / 10) + '%'); $('#bar').classList.toggle('hot', hot); e.classList.toggle('hot', hot);
}
function render() {
  const s = G?.s, live = s && !['lobby', 'end'].includes(s.phase), t = s ? Object.values(s.teams).filter(m => m.pid).length : 0;
  const tag = G && !G.solo ? `Room <b>${esc(G.code)}</b> ${t}/10 <button data-do="share">Copy invite</button><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Join my auction: ' + invite())}">WhatsApp</a>` : '';
  if (drawn.tag !== tag) $('#roomtag').innerHTML = drawn.tag = tag;
  if ($('#dlg').open && $('.hostpick') && !boss()) $('#dlg').close();
  const swap = boss() && s && s.phase !== 'end' && others().length ? '<button data-do="hosts">Change host</button>' : '';
  put('ctl', swap + (boss() && live ? `${s.phase === 'paused' ? '<button class="go" data-do="resume">Resume</button>' : `<button class="or" data-do="pause" ${RUNS.includes(s.phase) ? '' : 'disabled'}>Pause</button>`}<button class="rd" data-do="finish">${sure.what === 'finish' && Date.now() - sure.at < 4000 ? 'Tap again to end' : 'End'}</button>` : ''));
  document.body.classList.toggle('live', !!live); app.classList.toggle('wide', view === 'home' || !s || s.phase === 'lobby');
  status(); teamPop();
  if (view === 'home' || !G) return home();
  if (!G.s) { const h = `<h1>Joining room ${esc(G.code)}</h1><p>${online ? 'Looking for the room. If this takes more than a few seconds, check the code.' : 'Connecting…'}</p><button data-do="exit">Back</button>`; if (drawn.join !== h) { drawn = { join: h }; app.innerHTML = h; } return; }
  G.s.phase === 'lobby' ? lobby() : room();
}
setInterval(clock, 100);
document.addEventListener('error', e => { const b = e.target.closest?.('.ph'); if (b) { broken.add(e.target.getAttribute('src')); b.remove(); } }, true);   // photo didn't load: show the name only

/* ---------- input ---------- */
const copy = (text, ok) => navigator.clipboard.writeText(text).then(() => toast(ok), () => { $('#dlg').innerHTML = `<p>Copy this text:</p><textarea readonly style="width:100%;height:240px">${esc(text)}</textarea><form method="dialog"><button>Close</button></form>`; $('#dlg').showModal(); });
const saveName = () => { const n = $('#nm'); if (n) { me.name = n.value.trim().slice(0, 20); store.set('me', me); } };
// The host gives the controls to someone else, also just before leaving
function pickHost(out) {
  $('#dlg').innerHTML = `<div class="hostpick"><h2>${out ? 'Who is the host after you?' : 'Give the host role to'}</h2><p>${out ? 'You are leaving the auction. The new host can pause and end it.' : 'They can pause and end the auction, and you no longer can.'}</p>${others().map(([t, m]) => `<button data-do="give" data-pid="${esc(m.pid)}" ${out ? 'data-out="1"' : ''}>${tm(t)}<span>${esc(m.name)}</span></button>`).join('')}<form method="dialog"><button>${out ? 'Stay in the auction' : 'Cancel'}</button></form></div>`;
  $('#dlg').showModal();
}
const sure = {};
const twice = (b, text, go) => { if (sure.what === b.dataset.do && Date.now() - sure.at < 4000) { sure.what = ''; go(); } else { sure.what = b.dataset.do; sure.at = Date.now(); b.textContent = text; } };
function ctl(op, x) {
  if (!boss()) return; if (G.host) return run(op, x);
  if (op !== 'host') return ask('ctl', { op, x });
  told = { k: 'ctl', x: { op, x }, id: rid(8), at: Date.now(), sent: Date.now() }; ask('ctl', { op, x, id: told.id });
}
function run(op, x) {   // this browser runs the auction
  const e = G.eng; if (op === 'pause' || op === 'resume') G.goAt = 0;
  ({ start: () => e.start(), pause: () => e.pause(), resume: () => e.resume(), skip: () => e.skipSet(), finish: () => e.finish(), recall: () => e.recall(), set: () => e.set(x || {}), host: () => { if (typeof x?.pid === 'string' && here(x.pid)) e.give(x.pid); } })[op]?.();
}
function invite() { return /^https?:/.test(location.origin) ? location.origin + location.pathname + '#' + G.code : G.code; }
const DO = {
  solo() { host('SOLO', create(PLAYERS, 'SOLO', { rtm: true }), true); },
  create() { if (!me.name) { toast('Enter your name first'); return $('#nm').focus(); } const c = rid(6); host(c, create(PLAYERS, c, { rtm: true }), false); },
  continue() { const g = savedGame(); if (g) g.solo ? host(g.state.code, g.state, true) : join(g.state.code, g); },
  start() { ctl('start'); }, pause() { ctl('pause'); }, resume() { ctl('resume'); }, recall() { drawn = {}; ctl('recall'); },
  skip(b) { twice(b, 'Tap again to skip them for everyone', () => ctl('skip')); },
  finish(b) { twice(b, 'Tap again to end', () => ctl('finish')); draw(); setTimeout(draw, 4100); },
  bid(b) {
    const x = { lot: +b.dataset.lot, amount: +b.dataset.amt };
    if (G.host) return act('bid', x);
    pend = { ...x, id: rid(8), at: Date.now(), sent: Date.now() }; ask('bid', { ...x, id: pend.id }); render(); setTimeout(draw, 720);
  },
  keep(b) { const i = +b.dataset.i, l = picks.ids; picks.ids = l.includes(i) ? l.filter(x => x !== i) : [...l, i]; act('keep', { ids: picks.ids }); render(); },
  ready(b) { act('ready', { v: b.dataset.v ? 1 : 0, ids: picks.ids }); render(); },
  match(b) { act('match', { lot: G.s.at, step: G.s.rtm.step, v: +b.dataset.v }); render(); },
  pass(b) { act('pass', { lot: +b.dataset.lot }); },
  unpass(b) { act('unpass', { lot: +b.dataset.lot }); },
  hosts() { pickHost(false); },
  give(b) {
    const out = !!b.dataset.out, pid = b.dataset.pid; $('#dlg').close();
    if (pid) { ctl('host', { pid }); if (!out) draw(); }
    if (out) DO.exit();
  },
  exit() { leaveGame(); view = 'home'; location.hash = ''; render(); },
  share() { copy(invite(), 'Invite link copied'); },
  savesq(b) {
    const t = b.dataset.team, f = squadFile(t); URL.revokeObjectURL(picUrl); picUrl = URL.createObjectURL(f);
    const a = document.createElement('a'); a.href = picUrl; a.download = f.name; document.body.append(a); a.click(); a.remove();
    if (!PHONE) return toast('Squad picture saved to your downloads');
    // Some apps' built-in browsers ignore downloads, so the picture is shown as well
    $('#dlg').innerHTML = `<form method="dialog"><button>Close</button></form><p>Saved to your downloads. If it isn't there, press and hold the picture to save it.</p><img class="sqpic" alt="${TEAMS[t][0]} squad" src="${picUrl}">`; $('#dlg').showModal();
  },
  sharesq(b) {
    const t = b.dataset.team, text = squadText(t), files = [squadFile(t)], fall = e => { if (e?.name !== 'AbortError') window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener') };
    try { if (PHONE && navigator.canShare?.({ files })) return navigator.share({ files }).catch(fall); if (PHONE && navigator.share) return navigator.share({ text }).catch(fall); } catch {}
    fall();
  },
  team(b) { const same = openTm === b.dataset.team; openTm = b.dataset.team; teamPop(); if (!same) $('#tmb').scrollTop = 0; $('#tm').focus({ preventScroll: true }); },
  shut() { const t = openTm; openTm = ''; teamPop(); $(`.tcard[data-t=${t}]`)?.focus({ preventScroll: true }); },
  copy() { const l = G.s.phase === 'end' ? ranking() : []; copy((l.length ? 'Team ranking\n' + l.map((r, i) => `${i + 1}. ${TEAMS[r.t][0]} ${r.score.toFixed(1)}${r.full ? '' : ' (incomplete)'}`).join('\n') + '\n\n' : '') + Object.keys(TEAMS).filter(t => G.s.teams[t].sq.length).map(squadText).join('\n\n'), 'Squads copied'); },
};
document.addEventListener('click', e => {
  if (e.target.id === 'tmback') return DO.shut();
  const b = e.target.closest('button'); if (!b) return;
  saveName();
  if (b.dataset.do) DO[b.dataset.do]?.(b);
  else if (b.dataset.sit) act('sit', { t: b.dataset.sit });
  else if (b.dataset.cat) { F.r = F.r === b.dataset.cat ? '' : b.dataset.cat; document.querySelectorAll('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x.dataset.cat === F.r)); pool(view === 'home' ? 'pool' : 'pane'); }
  else if (b.dataset.tab) { tab = b.dataset.tab; render(); $('#pane').scrollTop = 0; }
  else if (b.id === 'home') { if (boss() && G.s && G.s.phase !== 'end' && others().length) pickHost(true); else if (G?.s && [...RUNS, 'gap', 'paused'].includes(G.s.phase) && !(Date.now() - sure.home < 4000)) { sure.home = Date.now(); toast('Tap Gavel XI again to leave this auction'); } else if (G) { sure.home = 0; DO.exit(); } }
  else if (b.id === 'credits') {
    const c = Object.entries(PHOTOS.credits);
    $('#dlg').innerHTML = `<form method="dialog"><button>Close</button></form><h2>Player data</h2><p>Players, sets, base prices and 2027 teams come from published IPL 2027 auction lists, checked on 30 December 2026. Base prices for players who were retained or traded are this game's own estimates. The ratings in the final ranking are also our own estimates, made with match data from Cricsheet (cricsheet.org).</p><h2>Photo credits</h2><p>${c.length} photos from Wikimedia Commons, cropped to a square. Players without a freely licensed photo show their name only.</p><ul>${c.map(([n, x]) => `<li>${esc(n)}: <a href="${esc(x[2])}" target="_blank" rel="noopener">${esc(x[0])}</a>, ${esc(x[1])}</li>`).join('')}</ul>`;
    $('#dlg').showModal();
  }
});
document.addEventListener('submit', e => {
  if (e.target.method === 'dialog') return; e.preventDefault(); saveName();
  if (e.target.id === 'jf') { const c = $('#code').value.trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(c)) return toast('Room codes have 6 letters or digits'); if (!me.name) { toast('Enter your name first'); return $('#nm').focus(); } const g = savedGame(); g && !g.solo && g.state.code === c ? DO.continue() : join(c); }
  if (e.target.id === 'cf') { const x = $('#ct').value.trim(); if (x) act('say', { x }); $('#ct').value = ''; }
});
document.addEventListener('input', e => {
  const k = { fq: 'q', fp: 'p', fs: 's', ft: 't' }[e.target.id];
  if (k) { F[k] = e.target.value; pool(view === 'home' ? 'pool' : 'pane'); }
});
document.addEventListener('change', e => {
  const v = e.target.value;
  if (e.target.id === 'nm') saveName();
  const set = { cm: { mode: v }, cs: { timer: +v }, ht: { timer: +v }, cb: { bots: !!v }, cr: { rtm: !!v } }[e.target.id]; if (set && boss()) ctl('set', set);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && openTm && !$('#dlg').open) return DO.shut(); if (e.key.toLowerCase() === 'b' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) $('[data-do=bid]:not(:disabled)')?.click(); });
addEventListener('hashchange', () => { if (view === 'home') render(); });
home(); status();
if (!NONET && (Net.away || /^https/.test(location.protocol) && /^#[A-Z0-9]{6}$/.test(location.hash))) Net.wake();   // opened from an invite: wake the server while the name is typed
{ const c = location.hash.slice(1), g = savedGame(); if (g && !g.solo && g.state.code === c && g.state.phase !== 'end') DO.continue(); else if (me.name && c && store.get('room') === c) join(c); }
}
