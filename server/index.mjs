// The live auction server. The pages are a separate static site.
import { createServer } from 'node:http';
import { attach } from './relay.mjs';
const server = createServer((req, res) => {
  const ok = req.url === '/live/ok' || req.url === '/';
  res.writeHead(ok ? 200 : 404, { 'content-type': 'text/plain', 'access-control-allow-origin': '*' }); res.end(ok ? `ok ${relay.people()}` : 'Not found');
});
const relay = attach(server);   // /live/ok also says how many people are connected, so an update can wait until nobody is playing
for (const e of ['uncaughtException', 'unhandledRejection']) process.on(e, x => console.error(e, x?.stack || x));   // one fault must not stop everyone's auction
server.on('clientError', (e, socket) => socket.destroy());
process.on('SIGTERM', () => { relay.close(); setTimeout(() => process.exit(0), 500); });   // pages carry on by themselves and connect to the new copy
server.listen(+process.env.PORT || 10000, '0.0.0.0');
