// Online rooms. One player's browser (the host) runs the auction; everyone else sends requests to it.
// Every message goes by all the routes that work: the site's own relay (same address as the page, so networks that let
// the page load let it through) and two free public MQTT brokers. The app drops the extra copies, so one dead route is harmless.
(function (root) {
  const BROKERS = root.BROKERS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const RELAY = root.RELAY ?? (/^http/.test(location.protocol) ? location.origin.replace(/^http/, 'ws') + '/live/' : '');
  let lib;   // the MQTT library is large, so fetch it only when someone enters a room
  const mqttLib = () => lib ||= new Promise((ok, no) => { if (root.mqtt) return ok(root.mqtt); const s = document.createElement('script'); s.src = 'vendor/mqtt.min.js'; s.onload = () => ok(root.mqtt); s.onerror = () => { lib = null; no(); }; document.head.append(s); });

  // The server sends only what changed since the last message of the same kind; see `diff` in server/game.mjs.
  const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const patch = (a, d) => { for (const k of d.$ || []) delete a[k]; for (const k in d) if (k !== '$') { if (plain(a[k]) && plain(d[k])) patch(a[k], d[k]); else a[k] = d[k]; } return a; };
  function relay(url, got, change) {
    let ws, due = 0, open = false, dead = false, wait = 500, timer, heard = 0, hosting = false, base = {};
    const lost = code => { clearTimeout(timer); if (open) { open = false; change(); } if (dead || code === 4000) return; timer = setTimeout(start, code === 1012 ? 50 : wait); wait = Math.min(wait * 2, 4000); };
    function start() {
      let mine; try { mine = ws = new WebSocket(url); } catch { return; }
      const slow = setTimeout(() => mine.readyState === 0 && mine.close(), 12000);   // the relay may need a few seconds to wake up
      mine.onopen = () => { clearTimeout(slow); if (mine !== ws || dead) return mine.close(); wait = 500; heard = Date.now(); open = true; base = {}; mine.send('D1'); if (hosting) mine.send('H1'); change(); };
      mine.onmessage = e => { heard = Date.now(); const k = e.data[0], x = e.data.slice(1); if (dead || mine !== ws) return; if (k === 'r' || k === 'h') return got(k, x);
        if (k === 'f') { const o = JSON.parse(x); base[o.k] = o; got('r', x); }
        if (k === 'd') { const o = JSON.parse(x); if (base[o.k]) got('r', JSON.stringify(patch(base[o.k], o.d))); else { base = {}; mine.send('D1'); } } };
      mine.onclose = e => { clearTimeout(slow); if (mine === ws) lost(e.code); };
      mine.onerror = () => {};
    }
    const check = setInterval(() => { if (!open) return; if (due && heard >= due - 2500) due = 0; if (Date.now() - heard > 6500 || due && Date.now() > due) { due = 0; const old = ws; ws = null; old.close(); return lost(0); } if (Date.now() - heard > 1500) ws.send("p"); }, 1000);
    start();
    return {
      isRelay: true, get open() { return open; }, send: (k, m) => open && ws.send(k + m),
      host(on) { hosting = on; if (open) ws.send(on ? 'H1' : 'H0'); },
      wake() { if (!open && !dead && ws?.readyState !== 0) { wait = 500; clearTimeout(timer); start(); } else if (open) { due = Date.now() + 2500; ws.send('p'); } },   // after sleep: a dead connection is replaced in 2.5 seconds
      close() { dead = true; clearInterval(check); clearTimeout(timer); ws?.close(); },
    };
  }
  function broker(url, base, got, change) {
    const room = base + 'room', asks = base + 'host';
    let c, open = false, dead = false, hosting = false;
    mqttLib().then(mqtt => {
      if (dead) return;
      c = mqtt.connect(url, { reconnectPeriod: 2000, connectTimeout: 8000, clean: true, keepalive: 15 });
      c.on('connect', () => c.subscribe(hosting ? [room, asks] : room, err => { if (!err && !dead && !open) { open = true; change(); } }));
      c.on('close', () => { if (open) { open = false; change(); } });
      c.on('error', () => {});
      c.on('message', (t, m) => !dead && got(t === room ? 'r' : 'h', m.toString(), true));
    }, () => {});
    return {
      get open() { return open; }, send: (k, m) => open && c.publish(k === 'r' ? room : asks, m),
      host(on) { if (hosting === on) return; hosting = on; if (open) on ? c.subscribe(asks) : c.unsubscribe(asks); },
      wake() { if (c && !open && !dead) c.reconnect(); }, close() { dead = true; c?.end(true); },
    };
  }
  function connect(code, onRoom, onAsk, onStatus) {
    let bridge = false; const got = (k, text, viaBroker) => { let o; try { o = JSON.parse(text); } catch { return; } if (o && typeof o === 'object' && bridge) { if (viaBroker && k === 'h' && !o.rl) routes[0].send('h', text); if (!viaBroker && k === 'r' && o.srv) routes.forEach(r => r.isRelay || r.send('r', text)); }
      if (o && typeof o === 'object') (k === 'r' ? onRoom : onAsk)(o); };
    let routes = []; const count = () => routes.filter(r => r.open).length, change = () => onStatus(count());
    routes = [...(RELAY ? [relay(RELAY + code, got, change)] : []), ...BROKERS.map(u => broker(u, `gavelxi/v2/${code}/`, got, change))];
    const send = (k, o) => { const m = JSON.stringify(o); routes.forEach(r => r.send(k, m)); };
    return {
      get ready() { return count() > 0; }, get relay() { return !!routes[0]?.isRelay && routes[0].open; }, get mq() { return routes.some(r => !r.isRelay && r.open); },
      offer: o => routes[0].send('S', JSON.stringify(o)),
      // One connected page carries messages between the server and players who can only reach the public brokers.
      bridge(on) { if (bridge !== on) { bridge = on; routes.forEach(r => r.isRelay || r.host(on)); } }, toRoom: o => send('r', o), toHost: o => send('h', o),
      host: on => routes.forEach(r => r.host(on)), wake: () => routes.forEach(r => r.wake()),
      close: () => setTimeout(() => routes.forEach(r => r.close()), 150),
    };
  }
  // The live server can be on another address than the page, and it may be asleep: opening the page wakes it.
  const AWAY = RELAY && !RELAY.startsWith(location.origin.replace(/^http/, 'ws'));
  root.Net = { connect, away: !!AWAY, wake: () => RELAY && fetch(RELAY.replace(/^ws/, 'http') + 'ok', { mode: 'no-cors', cache: 'no-store' }).catch(() => {}) };
})(this);
