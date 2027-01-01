// Auction rules. No page code here, so the host's browser and the tests run the same thing.
// Money is in lakh (100 lakh = 1 crore).
(function (root) {
  const TEAMS = {
    CSK: ['Chennai', '#f5c518', '#1a1300'], DC: ['Delhi', '#1f5fd0', '#fff'], GT: ['Gujarat', '#22405f', '#fff'],
    KKR: ['Kolkata', '#5a2d91', '#fff'], LSG: ['Lucknow', '#10a5b8', '#00262b'], MI: ['Mumbai', '#0a68b3', '#fff'],
    PBKS: ['Punjab', '#dd2433', '#fff'], RCB: ['Bengaluru', '#b5121b', '#fff'], RR: ['Rajasthan', '#ea3a90', '#fff'], SRH: ['Hyderabad', '#f26a21', '#260d00'],
  };
  // The auction runs through these five phases in order. A set's code decides its phase.
  const PHASES = [
    ['Core and captaincy', 'Marquee players. Teams spend big on captains and match-winners.'],
    ['Playing XI starters', 'First capped sets. Fill your main overseas and Indian starting places.'],
    ['Domestic core and backups', 'First uncapped sets. Find Indian talent at low base prices.'],
    ['Second-round value buys', 'Second capped sets. Fill gaps and backup overseas places.'],
    ['Squad fillers', 'Accelerated round. Unsold players return at base price and the timer runs faster.'],
  ];
  const phaseOf = set => /^M/.test(set) ? 1 : /^U..1$/.test(set) ? 3 : /^..1$/.test(set) ? 2 : /^..2$/.test(set) ? 4 : 5;
  const MODES = {
    full: { label: 'Full auction', lots: 9999, min: 18, max: 25, os: 8, wk: 2 },
    medium: { label: 'Medium', lots: 260, min: 18, max: 25, os: 8, wk: 2 },
    quick: { label: 'Quick', lots: 220, min: 18, max: 25, os: 8, wk: 2 },
  };
  // What every squad must have: [name, one, number, roles that count]. Wicketkeepers also count as batsmen.
  const MUST = [['batsmen', 'batsman', 7, 'BW'], ['all-rounders', 'all-rounder', 3, 'A'], ['fast bowlers', 'fast bowler', 5, 'F'], ['spinners', 'spinner', 2, 'S'], ['wicketkeepers', 'wicketkeeper', 2, 'W']];
  const TIMERS = [5, 7, 9, 10, 15, 20];   // seconds the host can choose from
  const LATE = 3000, EXTEND = 5000;        // a bid with 3 seconds or less left adds 5 more; any earlier bid restarts it
  const FAST = { secs: 5, late: 2000, extend: 2000 };   // uncapped players always get 5 seconds, and a bid in the last 2 adds 2
  const LOWEST = 30;
  // Retentions and Right to Match, as in the IPL's Player Regulations for 2025 to 2027 (the last mega auction), except the price: the best player kept costs at most the first step, the next best the second and so on, and never more than the player's own price (10th field in players.js).
  // At most 6 of last season's players in all, kept before the auction or matched in it: 5 capped, 2 uncapped.
  const KEEP = { max: 6, capped: 5, uncapped: 2, secs: 90, ask: 12 };
  const RUNS = ['bid', 'retain', 'rtm'];   // phases with a running clock
  const step = b => b < 100 ? 5 : b < 200 ? 10 : b < 300 ? 20 : 25;

  function shuffleSets(players, lots, rnd, skip = {}) {
    const sets = [];
    players.forEach((p, i) => { if (skip[i]) return; const l = sets[sets.length - 1]; l && l.s === p[5] ? l.ids.push(i) : sets.push({ s: p[5], ids: [i] }); });
    const out = [];
    for (const { s, ids } of sets) {
      if (lots === 'p4' && phaseOf(s) === 5) break;
      if (out.length >= lots) break;
      for (let i = ids.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ids[i], ids[j]] = [ids[j], ids[i]]; }
      out.push(...ids);
    }
    if (lots === 'p4') return out;
    // A shorter auction still needs enough of each role for ten full squads, so later players of a scarce role join it.
    const in_ = out.slice(0, lots), later = lots < players.length ? sets.flatMap(x => x.ids).filter(i => !in_.includes(i)) : [], kept = Object.keys(skip).map(Number);
    for (const [, , n, k] of MUST) { const is = i => k.includes(players[i][2]); let short = Math.ceil(n * 13) - [...in_, ...kept].filter(is).length; for (const i of later) if (short > 0 && is(i) && !in_.includes(i)) { in_.push(i); short--; } }
    return in_;
  }

  // Changes when the player list changes, so an auction saved with an older list is not resumed with wrong names.
  const signature = players => players.length + ':' + players.reduce((h, p) => (h * 31 + p[0].length * 7 + p[0].charCodeAt(0) + p[0].charCodeAt(p[0].length - 1)) >>> 0, 7);
  function create(players, code, cfg) {
    const teams = {};
    for (const t in TEAMS) teams[t] = { pid: '', name: '', bot: false, purse: 0, sq: [] };
    return { code, sig: signature(players), acc: -1, phase: 'lobby', order: [], at: -1, bid: 0, by: '', left: 0, pass: [], res: 0, round: 1, teams, sold: {}, unsold: [], log: [], nlog: 0, cfg: { mode: 'full', timer: 10, purse: 12000, bots: true, ...cfg } };
  }

  // grace: extra milliseconds after 0 in which a bid still counts, so a slow connection doesn't lose a bid made in time
  class Auction {
    constructor(players, state, opt = {}) {
      this.P = players; this.s = state; this.rnd = opt.random || Math.random; this.now = opt.now || Date.now;
      this.end = 0; this.grace = opt.grace || 0; this.away = opt.away || (() => false); this.on = opt.onChange || (() => {}); this.val = {}; this.botAt = 0; state.pass ||= []; state.keep ||= {}; state.rdy ||= [];
      if (opt.live) { this.end = this.now() + (state.phase === 'gap' ? 2200 : state.left || 0); if (['bid', 'rtm'].includes(state.phase)) this.value(); }   // handed over while running
      else if (RUNS.includes(state.phase) || state.phase === 'gap') { if (state.phase === 'gap') this.next(); this.pause(opt.note || 'Host reconnected. Auction paused.'); }
    }
    get rule() { return MODES[this.s.cfg.mode]; }
    // Which of the five phases the current player belongs to (0 before the start)
    stage() { const s = this.s; return s.at < 0 ? 0 : s.acc >= 0 && s.at >= s.acc ? 5 : phaseOf(this.P[s.order[Math.min(s.at, s.order.length - 1)]][5]); }
    quick() { const p = this.P[this.s.order[this.s.at]]; return !!p && !p[3]; }   // the player being bid on is uncapped
    late() { return this.quick() ? FAST.late : LATE; }
    clock() { const f = this.s.phase === 'paused' ? this.s.was : this.s.phase; if (f === 'retain') return KEEP.secs; if (f === 'rtm') return KEEP.ask; if (this.quick()) return FAST.secs; const { timer } = this.s.cfg; return this.stage() === 5 ? Math.max(5, timer / 2 | 0) : timer; }
    log(k, x) { this.s.log.push({ k, id: ++this.s.nlog, ...x }); if (this.s.log.length > 80) this.s.log.shift(); }
    fire() { this.on(this.s); }
    left() { return RUNS.includes(this.s.phase) ? Math.max(0, this.end - this.now()) : this.s.left; }
    base(i) { return this.s.low ? LOWEST : this.P[i][4]; }   // in the completing round everyone costs the lowest price
    asking() { const s = this.s; return s.by ? s.bid + step(s.bid) : this.base(s.order[s.at]); }
    overseas(t) { return this.s.teams[t].sq.filter(([i]) => this.P[i][1] !== 'IND').length; }
    // Wicketkeepers the team still has to buy, and places it still has to fill to reach the minimum squad
    keepers(t) { return this.s.teams[t].sq.filter(([i]) => this.P[i][2] === 'W').length; }
    // gap: how many of each MUST role are missing. roles: places those take (a wicketkeeper fills two needs). all: also counts the minimum squad.
    needs(t, plus) {
      const l = this.s.teams[t].sq.map(x => this.P[x[0]][2]); if (plus) l.push(plus);
      const gap = MUST.map(([, , n, k]) => Math.max(0, n - l.filter(r => k.includes(r)).length)), roles = Math.max(gap[0], gap[4]) + gap[1] + gap[2] + gap[3];
      return { wk: gap[4], gap, roles, all: Math.max(roles, this.rule.min - l.length, 0) };
    }
    // The gaps in words: 3 batsmen and 1 spinner. A missing wicketkeeper is not also counted as a batsman.
    gaps(gap) { const g = [Math.max(0, gap[0] - gap[4]), ...gap.slice(1)], l = MUST.map((m, k) => g[k] ? `${g[k]} ${m[g[k] === 1 ? 1 : 0]}` : '').filter(Boolean); return l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0] || ''; }
    playing() { return Object.keys(this.s.teams).filter(t => this.s.teams[t].pid || this.s.teams[t].bot); }
    // Players still to come (after the current one) for each MUST role
    stock() {
      const s = this.s, key = [s.at, s.round, s.order.length, s.unsold.length].join(); if (this.stk?.key === key) return this.stk.n;
      const come = [...s.order.slice(s.at + 1), ...s.unsold]; this.stk = { key, n: MUST.map(m => come.filter(i => m[3].includes(this.P[i][2])).length) }; return this.stk.n;
    }
    // Why this team must leave the current player: its last places belong to roles it lacks, or other teams need the few who are left. '' if there is no reason.
    must(t) {
      const r = this.P[this.s.order[this.s.at]][2], n = this.needs(t), a = this.needs(t, r), left = this.rule.max - this.s.teams[t].sq.length;
      if (a.roles > left - 1) return left === 1 ? `Last place is for: ${this.gaps(n.gap)}` : `Last ${left} places are for: ${this.gaps(n.gap)}`;
      const have = this.stock(), other = this.playing().filter(k => k !== t).map(k => this.needs(k).gap);
      const k = MUST.findIndex((m, k) => m[3].includes(r) && !n.gap[k] && have[k] < other.reduce((x, g) => x + g[k], 0));
      return k < 0 ? '' : `Kept for teams that still need ${MUST[k][0]}`;
    }
    // Keeps back the lowest price for every place that must still be filled after this player
    maxBid(t) { return this.s.teams[t].purse - LOWEST * this.needs(t, this.P[this.s.order[this.s.at]]?.[2] || 'X').all; }
    // '' when the team may bid now, otherwise the reason it can't
    blocked(t) {
      const s = this.s, m = s.teams[t];
      if (!m) return 'Choose a team to bid';
      if (s.phase !== 'bid') return s.phase === 'paused' ? 'Auction paused' : s.phase === 'rtm' ? 'Right to Match' : 'Bidding is closed';
      if (s.by === t) return 'You have the highest bid';
      if (s.pass?.includes(t)) return 'You skipped this player';
      if (m.sq.length >= this.rule.max) return `Squad full (${this.rule.max})`;
      if (this.P[s.order[s.at]][1] !== 'IND' && this.overseas(t) >= this.rule.os) return `Overseas limit reached (${this.rule.os})`;
      if (s.low && !this.needs(t).all) return 'Only for teams completing their squads';
      const must = this.must(t); if (must) return must;
      if (this.asking() > m.purse) return 'Not enough purse left';
      if (this.asking() > this.maxBid(t)) return `Rest of purse is kept for ${Math.round((m.purse - this.maxBid(t)) / LOWEST)} more players`;
      return '';
    }
    sit(pid, name, t) {
      const s = this.s, m = s.teams[t];
      if (!m || s.phase === 'end' || (m.pid && m.pid !== pid && !this.away(m.pid))) return false;   // a team whose player has gone can be taken over
      for (const k in s.teams) if (s.teams[k].pid === pid && k !== t) { if (s.phase !== 'lobby') return false; s.teams[k].pid = ''; s.teams[k].name = ''; }
      if (m.pid === pid && m.name === name) return true;
      if (s.phase !== 'lobby' && !m.pid && !m.bot && !m.sq.length && !m.purse) m.purse = s.cfg.purse;   // a late player starts with a full purse
      m.pid = pid; m.name = name; m.bot = false;
      this.log('join', { t, n: name }); this.fire(); return true;
    }
    leave(pid) {
      const s = this.s;
      for (const k in s.teams) if (s.teams[k].pid === pid) {
        const m = s.teams[k]; this.log('leave', { t: k, n: m.name }); m.pid = ''; m.name = '';
        if (s.phase !== 'lobby') m.bot = s.cfg.bots;
      }
      this.fire();
    }
    set(cfg) {
      const c = this.s.cfg;
      if (cfg.timer) c.timer = Math.min(60, Math.max(5, +cfg.timer || 10));
      if (this.s.phase === 'lobby') {
        if (Object.keys(MODES).includes(cfg.mode)) c.mode = cfg.mode;
        if ('bots' in cfg) c.bots = !!cfg.bots;
        if ('rtm' in cfg) c.rtm = !!cfg.rtm;
      }
      this.fire();
    }
    start() {
      const s = this.s; if (s.phase !== 'lobby') return;
      for (const t in s.teams) { const m = s.teams[t]; m.bot = !m.pid && s.cfg.bots; m.purse = m.pid || m.bot ? s.cfg.purse : 0; }
      if (!s.cfg.rtm) return this.open();
      s.phase = 'retain'; s.keep = {}; s.rdy = []; this.end = this.now() + KEEP.secs * 1000;
      for (const t in s.teams) if (s.teams[t].bot) s.keep[t] = this.wants(t);
      this.log('note', { x: 'Teams are choosing the players to retain' }); this.fire();
    }
    open() {
      const s = this.s;
      s.order = shuffleSets(this.P, this.rule.lots, this.rnd, s.sold);
      this.log('note', { x: 'The auction has started' });
      this.next();
    }

    /* ----- retentions ----- */
    past(t) { return this.P.map((p, i) => i).filter(i => this.P[i][8] === t); }   // last season's players
    // '' when these players may all be retained, otherwise the reason they can't
    keepWhy(t, ids) {
      const c = ids.filter(i => this.P[i]?.[3]).length;
      return ids.some(i => this.P[i]?.[8] !== t) || new Set(ids).size !== ids.length ? 'Not your player last season' : ids.length > KEEP.max ? `At most ${KEEP.max} players` : c > KEEP.capped ? `At most ${KEEP.capped} capped players` : ids.length - c > KEEP.uncapped ? `At most ${KEEP.uncapped} uncapped players` : this.total(ids) > this.s.teams[t].purse - LOWEST * Math.max(0, this.rule.min - ids.length) ? 'Not enough purse left for a full squad' : '';
    }
    costs(ids) { return ids.map(i => this.P[i][9]); }   // the IPL 2026 price, up to 2 Cr more or less for form
    total(ids) { return this.costs(ids).reduce((a, b) => a + b, 0); }
    keep(t, ids) {
      const s = this.s; if (s.phase !== 'retain' || !s.teams[t]?.pid || s.rdy.includes(t) || !Array.isArray(ids) || this.keepWhy(t, ids)) return false;
      s.keep[t] = ids.map(Number); this.fire(); return true;
    }
    ready(t, v, ids) {   // the final list comes with the answer, in case an earlier message was lost
      const s = this.s; if (s.phase !== 'retain' || !s.teams[t]?.pid || s.rdy.includes(t) === !!v) return false;
      if (v && Array.isArray(ids) && !this.keepWhy(t, ids)) s.keep[t] = ids.map(Number);
      s.rdy = v ? [...s.rdy, t] : s.rdy.filter(k => k !== t); this.fire(); return true;
    }
    chosen(t) { const m = this.s.teams[t]; return !m.pid || this.s.rdy.includes(t) || this.away(m.pid); }   // nobody waits for a player who has gone
    // A computer team keeps the players who are worth more than their retention price, going by their record and their 2027 price.
    wants(t) {
      const worth = i => this.P[i][10], ids = [];
      for (const i of this.past(t).sort((a, b) => worth(b) - this.P[b][9] - worth(a) + this.P[a][9])) if (worth(i) - this.total([...ids, i]) + this.total(ids) > 100 && !this.keepWhy(t, [...ids, i])) ids.push(i);
      return ids;
    }
    kept() {   // the choices are final
      const s = this.s;
      for (const t in s.teams) {
        const m = s.teams[t], ids = m.pid || m.bot ? s.keep[t] || [] : []; if (!m.pid && !m.bot) continue;
        const c = this.costs(ids); ids.forEach((i, k) => { m.sq.push([i, c[k], 'R']); m.purse -= c[k]; s.sold[i] = [t, c[k], 'R']; });
        this.log('keep', { t, p: ids, a: c.reduce((x, y) => x + y, 0), c: this.cards(t) });
      }
      s.keep = {}; s.rdy = []; this.open();
    }

    /* ----- Right to Match ----- */
    cards(t) { return this.s.cfg.rtm ? KEEP.max - this.s.teams[t].sq.filter(x => x[2]).length : 0; }
    // '' when the team may match this price for the current player
    noMatch(t, price) {
      const s = this.s, m = s.teams[t], p = this.P[s.order[s.at]], mine = m.sq.filter(x => x[2] && !this.P[x[0]][3] === !p[3]).length;
      if (this.cards(t) <= 0) return 'No Right to Match cards left';
      if (mine >= (p[3] ? KEEP.capped : KEEP.uncapped)) return `Already kept ${mine} ${p[3] ? 'capped' : 'uncapped'} players`;
      if (m.sq.length >= this.rule.max) return 'No place left in the squad';
      const must = this.must(t); if (must) return must;
      if (p[1] !== 'IND' && this.overseas(t) >= this.rule.os) return 'Overseas limit reached';
      return price > this.maxBid(t) ? 'Not enough purse left' : '';
    }
    // The player's 2026 team, when it can match the winning bid. A player who pressed Skip has given that up.
    matcher() {
      const s = this.s, t = this.P[s.order[s.at]][8], m = s.teams[t];
      return s.cfg.rtm && m && t !== s.by && (m.pid ? !this.away(m.pid) && !s.pass.includes(t) : m.bot) && !this.noMatch(t, s.bid) ? t : '';
    }
    turn() { const r = this.s.rtm; return !r ? '' : r.step === 2 ? this.s.by : r.t; }   // the team that must answer now
    ask(t, step) { const s = this.s; s.phase = 'rtm'; s.rtm = { t, step, was: s.rtm?.was || s.bid }; this.end = this.now() + KEEP.ask * 1000; this.botAt = this.now() + 1400 + this.rnd() * 1200; this.fire(); }
    // Step 1: the old team matches or not. 2: the highest bidder may raise once. 3: the old team matches the raise or not.
    match(t, lot, n, v) {
      const s = this.s, r = s.rtm; if (s.phase !== 'rtm' || lot !== s.at || n !== r.step || t !== this.turn()) return false;
      if (n === 2) {
        const up = v ? Number(v) : 0;
        if (v && (!Number.isInteger(up) || up < s.bid + step(s.bid) || up > this.maxBid(t))) return false;
        if (!up) return this.settle(r.t, 'M'), true;
        s.bid = up; this.log('raise', { t, a: up, p: s.order[s.at] });
        if (this.noMatch(r.t, up)) return this.settle(t), true;
        return this.ask(r.t, 3), true;
      }
      if (!v) return this.settle(s.by), true;
      if (n === 1 && s.bid + step(s.bid) <= this.maxBid(s.by)) { this.log('match', { t, a: s.bid, p: s.order[s.at] }); return this.ask(t, 2), true; }
      return this.settle(t, 'M'), true;
    }
    next(over) {   // over: the host ended it
      const s = this.s, was = this.stage(); s.at++; s.bid = 0; s.by = ''; s.pass = []; s.res++;
      if (s.acc < 0 && (s.at >= s.order.length || phaseOf(this.P[s.order[s.at]][5]) === 5)) {
        s.acc = s.at; s.order.splice(s.at, 0, ...s.unsold.sort((a, b) => a - b));
        if (s.unsold.length) this.log('note', { x: `${s.unsold.length} unsold players are back for the accelerated round` });
        s.unsold = [];
      }
      // Squads must be complete: while some teams still lack players, unsold ones they need come back at the lowest price, for those teams only.
      const sold = Object.keys(s.sold).length;
      if (s.at >= s.order.length && !over && sold > (s.done || 0)) {
        const gap = this.playing().map(t => this.needs(t)).filter(n => n.all), more = new Set(), by = s.unsold.slice().sort((a, b) => (this.P[a][1] !== 'IND') - (this.P[b][1] !== 'IND') || this.P[a][4] - this.P[b][4]);
        const take = (n, is) => by.filter(i => is(this.P[i][2])).slice(0, n * 2 + 2).forEach(i => more.add(i));
        MUST.forEach((m, k) => { const n = gap.reduce((x, g) => x + g.gap[k], 0); if (n) take(n, r => m[3].includes(r)); });
        const any = gap.reduce((x, g) => x + g.all - g.roles, 0); if (any) take(any, () => true);
        if (more.size) { s.done = sold; s.low = 1; s.round++; s.unsold = s.unsold.filter(i => !more.has(i)); s.order.push(...[...more].sort((a, b) => a - b)); this.log('note', { x: `Some squads are not complete. ${more.size} unsold players are back at ₹${LOWEST} lakh for those teams` }); }
      }
      if (s.at >= s.order.length) { s.phase = 'end'; s.left = 0; this.log('note', { x: 'The auction is over' }); return this.fire(); }
      s.phase = 'bid'; this.end = this.now() + this.clock() * 1000;
      if (this.stage() !== was) this.log('phase', { x: this.stage() });
      const p = this.P[s.order[s.at]], prev = s.at && this.P[s.order[s.at - 1]];
      if (!prev || prev[5] !== p[5]) this.log('set', { x: p[5] });
      this.value(); this.fire();
    }
    bid(t, lot, amount) {
      const s = this.s;
      if (lot !== s.at || this.blocked(t) || amount !== this.asking()) return false;
      s.bid = amount; s.by = t;
      if (this.end - this.now() <= this.late()) this.end = Math.max(this.end, this.now()) + (this.quick() ? FAST.extend : EXTEND); else this.end = this.now() + this.clock() * 1000;
      this.log('bid', { t, a: amount, p: s.order[s.at] });
      this.fire(); return true;
    }
    // A team sits out the current player. It can't bid on them again unless they come back unsold.
    pass(t, lot) {
      const s = this.s, m = s.teams[t];
      if (!m || lot !== s.at || s.phase !== 'bid' || s.by === t || s.pass.includes(t)) return false;
      s.pass.push(t); if (!m.bot) this.log('pass', { t, p: s.order[s.at] }); this.fire(); return true;
    }
    unpass(t, lot) { const s = this.s, i = s.pass.indexOf(t); if (lot !== s.at || s.phase !== 'bid' || i < 0) return false; s.pass.splice(i, 1); this.fire(); return true; }
    // Once a team has skipped, there is no need to wait for the clock if nobody else can or wants to bid.
    settled() {
      const s = this.s, ask = this.asking(), person = s.pass.some(t => !s.teams[t].bot);
      return s.pass.length > 0 && Object.keys(s.teams).every(t => { const m = s.teams[t]; return t === s.by || !(m.pid || m.bot) || this.blocked(t) || m.bot && person && !(this.val[t] >= ask); });
    }
    close() { const o = this.s.by && this.matcher(); return o ? this.ask(o, 1) : this.settle(this.s.by); }
    settle(t, how) {   // how: 'M' when the old team used Right to Match
      const s = this.s, i = s.order[s.at]; s.by = t; s.rtm = null;
      if (s.by) { const m = s.teams[s.by], x = how ? [how] : []; m.purse -= s.bid; m.sq.push([i, s.bid, ...x]); s.sold[i] = [s.by, s.bid, ...x]; this.log('sold', { t: s.by, a: s.bid, p: i, ...(how ? { m: 1 } : {}) }); }
      else { s.unsold.push(i); this.log('unsold', { p: i }); }
      s.phase = 'gap'; s.left = 0; s.res++; this.end = this.now() + 2200; this.fire();
    }
    pause(x) { const s = this.s; if (!RUNS.includes(s.phase)) return; s.was = s.phase; s.left = Math.max(3000, this.end - this.now()); if (!this.end) s.left = this.clock() * 1000; s.phase = 'paused'; this.log('note', { x: x || 'Auction paused by the host' }); this.fire(); }
    resume() { const s = this.s; if (s.phase !== 'paused') return; s.phase = s.was || 'bid'; this.end = this.now() + s.left; if (s.phase !== 'retain') this.value(); this.log('note', { x: 'Auction resumed' }); this.fire(); }
    // The rest of the current set goes to the unsold list, so it can still come back later.
    skipSet() {
      const s = this.s; if (s.by || !s.order.length || !['bid', 'paused'].includes(s.phase)) return false;
      const set = this.P[s.order[s.at]][5];
      while (s.at < s.order.length && this.P[s.order[s.at]][5] === set) s.unsold.push(s.order[s.at++]);
      s.at--; this.log('note', { x: "Host skipped the rest of this set" }); this.next(); return true;
    }
    // Works at any time. A player still being bid on goes unsold and nobody pays; a sale that is already done stays.
    finish() { const s = this.s; if (['lobby', 'end'].includes(s.phase)) return false; if (s.acc < 0) s.acc = s.at + 1; if (s.phase !== 'gap' && s.order.length) { s.unsold.push(s.order[s.at]); s.by = ''; s.bid = 0; } s.rtm = null; s.unsold.push(...s.order.slice(s.at + 1)); s.order.length = s.at + 1; this.next(true); return true; }
    recall() {
      const s = this.s; if (s.phase !== 'end' || !s.unsold.length) return; s.low = s.done = 0;
      s.order.push(...s.unsold.sort((a, b) => a - b)); s.unsold = []; s.round++; s.at--;
      this.log('note', { x: 'Unsold players are back for another round' }); this.next();
    }
    // The host has the controls (start, pause, end, settings). `live` says who is connected; without a pid, the first connected owner gets it.
    heir(live) { const s = this.s; return Object.values(s.teams).map(m => m.pid).find(p => p && p !== s.own && live(p)) || ''; }
    give(pid, name) {
      const s = this.s; if (!pid || pid === s.own) return false;
      s.own = pid; this.log('note', { x: `${Object.values(s.teams).find(m => m.pid === pid)?.name || name || 'Another player'} is now the host` }); this.fire(); return true;
    }
    say(n, t, x) { this.log('chat', { n, t, x: String(x).slice(0, 200) }); this.fire(); }

    // Computer teams: each one sets a private limit for the player, near their real 2027 price.
    value() {
      const s = this.s, id = s.order[s.at], p = this.P[id], rest = s.order.length - s.at;
      this.val = {};
      // Players and wicketkeepers still to come, against what the computer teams still have to buy
      const bots = Object.keys(s.teams).filter(t => s.teams[t].bot), sum = k => bots.reduce((x, t) => x + Math.max(0, this.needs(t)[k]), 0);
      const come = [...s.order.slice(s.at), ...(s.acc < 0 ? s.unsold : [])], cheap = come.filter(i => this.P[i][4] <= 75).length;
      const tight = cheap < sum('all') * 1.8, all = this.playing().map(t => this.needs(t).gap), scarce = MUST.map((m, k) => this.stock()[k] + 1 < all.reduce((x, g) => x + g[k], 0) * 1.6);
      for (const t in s.teams) {
        const m = s.teams[t]; if (!m.bot) continue;
        const n = m.sq.length, N = this.needs(t), need = N.all, helps = MUST.some((m, k) => N.gap[k] && m[3].includes(p[2])), rare = MUST.some((m, k) => N.gap[k] && scarce[k] && m[3].includes(p[2]));
        const role = m.sq.filter(([i]) => this.P[i][2] === p[2]).length, want = { B: 5, W: 3, A: 6, F: 7, S: 3 }[p[2]];
        let v = p[7] ? p[7] * 100 * (.55 + this.rnd() * .75) : this.rnd() < (p[4] >= 100 ? .25 : .1) ? p[4] * 1.6 : 0;
        if (role >= want) v *= .45;
        v = Math.min(v, m.purse * (n < 4 ? .3 : .4));
        const behind = need > 0 && rest < need * 14;
        if (behind && this.rnd() < Math.min(1, need * 4 / Math.max(1, rest) + .1)) v = Math.max(v, p[4] + 15);
        if (need <= 0) v *= .5;
        v = Math.min(v, m.purse - 60 * Math.max(0, need - 1));   // leaves enough to finish the squad
        if (need > 0 && tight && p[4] <= 75 && (helps || need > N.roles) || rare || s.low && need > 0 || helps && (need <= N.roles + 1 || s.acc >= 0)) v = Math.max(v, p[4] + 15);
        else if (!helps && n + N.roles >= this.rule.min + 2) v = 0;   // the places left are for the roles it lacks
        this.val[t] = v;
      }
      this.botAt = this.now() + 600 + this.rnd() * 1200;
    }
    tick() {
      const s = this.s, now = this.now();
      if (s.phase === 'gap' && now >= this.end) return this.next();
      if (s.phase === 'retain') { if (now >= this.end + this.grace || Object.keys(s.teams).every(t => this.chosen(t))) this.kept(); return; }
      if (s.phase === 'rtm') {   // no answer in time means no
        const t = this.turn(), m = s.teams[t], n = s.rtm.step;
        if (now >= this.end + this.grace || (m.pid ? this.away(m.pid) : !m.bot)) return void this.match(t, s.at, n, 0);
        if (m.pid || now < this.botAt) return;
        const v = this.val[t] || 0, up = s.bid + step(s.bid) * (1 + Math.floor(this.rnd() * 3));
        return void this.match(t, s.at, n, n === 2 ? v >= up && up <= this.maxBid(t) ? up : 0 : v * 1.05 >= s.bid);
      }
      if (s.phase !== 'bid') return;
      if (now >= this.end + this.grace || this.settled()) return this.close();
      if (now >= this.botAt) {
        const ask = this.asking();
        const c = Object.keys(this.val).filter(t => s.teams[t].bot && this.val[t] >= ask && !this.blocked(t));
        this.botAt = now + 350 + this.rnd() * 900;
        if (c.length) this.bid(c[Math.floor(this.rnd() * c.length)], s.at, ask);
        // Computer teams that won't go this high skip one at a time.
        const o = Object.keys(this.val).filter(t => s.teams[t].bot && !(this.val[t] >= this.asking()) && !this.blocked(t));
        if (o.length) this.pass(o[Math.floor(this.rnd() * o.length)], s.at);
      }
    }
  }
  const api = { TEAMS, MODES, TIMERS, PHASES, MUST, phaseOf, signature, LOWEST, KEEP, RUNS, step, create, Auction };
  if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(this);
