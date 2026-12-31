// Passes messages between the players of one room, and runs the room's auction once a browser has handed it over (S).
// A message is one letter and then JSON: r = to everyone in the room, h = to the host. H1/H0 = I am (not) the host. p = are you there?
// D1 = send me only what changed (f = a whole message, d = the changes since the last one of its kind): free hosts count the data sent.
import { WebSocketServer } from 'ws';
import { createGame } from './game.mjs';
const MAX_ROOM = 40, MAX_ALL = 180, MAX_BYTES = 64 * 1024, MAX_RATE = 60;   // per second and player
export function attach(server) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_BYTES }), rooms = new Map(), games = new Map();
  const drop = c => { games.get(c)?.stop(); games.delete(c); }, safe = (c, f) => { try { f(); } catch (e) { console.error('game stopped', e?.message); drop(c); } };   // one broken room must not stop the others
  let all = 0;
  server.on('upgrade', (req, socket, head) => {
    socket.on('error', () => {});
    const m = /^\/live\/([A-Z0-9]{6})$/.exec((req.url || '').split('?')[0]), room = m && (rooms.get(m[1]) || new Set());
    if (!m || room.size >= MAX_ROOM || all >= MAX_ALL) { socket.end(`HTTP/1.1 ${m ? '503 Full' : '404 Not Found'}\r\nConnection: close\r\n\r\n`); return; }
    wss.handleUpgrade(req, socket, head, ws => {
      rooms.set(m[1], room); room.add(ws); all++;
      let sec = 0, n = 0; ws.host = false; ws.heard = Date.now();
      ws.on('error', () => {});
      ws.on('close', () => { room.delete(ws); all--; if (!room.size) rooms.delete(m[1]); });
      ws.on('message', d => {
        ws.heard = Date.now(); const now = ws.heard / 1000 | 0; if (now !== sec) { sec = now; n = 0; } if (++n > MAX_RATE) return;
        const x = d.toString(), k = x[0];
        if (k === 'p') return ws.send('p');
        if (k === 'D') { ws.base = {}; return; }
        if (k === 'H') { ws.host = x === 'H1'; return; }
        const code = m[1], game = games.get(code);
        if (k === 'S' || k === 'h' || k === 'r' && (game || /"probe"/.test(x.slice(0, 40)))) {
          let o; try { o = JSON.parse(x.slice(1)); } catch { return; } if (!o || typeof o !== 'object') return;
          if (k === 'S') return safe(code, () => {
            if (game && !(o.term > game.term)) return game.answer();
            if (!game && games.size >= 40) return;
            const g = createGame(code, room, o); if (g) { drop(code); games.set(code, g); }   // a broken copy must not replace a good one
          });
          if (k === 'h' && game) try { game.hear(o, ws); } catch (e) { console.error('message ignored', e?.message); }   // one bad message must not end the auction
          if (k === 'r' && game) { if (o.k === 'probe') game.answer(); else if (o.term > game.term) drop(code); }
        }
        if (k !== 'r' && k !== 'h') return;
        for (const o of room) if (o.readyState === 1 && (k === 'r' || o.host) && o.bufferedAmount < 1e6) o.send(x);
      });
    });
  });
  setInterval(() => { for (const [c, g] of games) if (g.idle() > 20 * 60000) drop(c); else safe(c, () => g.tick()); }, 100).unref();
  // Drop players whose connection died without saying so. Live pages send something every few seconds.
  setInterval(() => { for (const r of rooms.values()) for (const ws of r) if (Date.now() - ws.heard > 45000) ws.terminate(); }, 15000).unref();
  return { games, people: () => all, close() { for (const [c, g] of games) { safe(c, () => g.publish(true, 2)); drop(c); } for (const r of rooms.values()) for (const ws of r) ws.close(1012, 'Server restarting'); } };
}
