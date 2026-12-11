import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Store } from './store.js';
import { createApp } from './app.js';
import { synchronize } from './senamhi.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const store = new Store();
const app = createApp(store);
const port = Number(process.env.PORT || 3000);
let vite;
if (process.argv.includes('--production')) {
  app.use(express.static(path.join(root, 'dist')));
  app.get('/{*path}', (req, res) => res.sendFile(path.join(root, 'dist/index.html')));
} else {
  const {
    createServer
  } = await import('vite');
  vite = await createServer({
    root,
    server: {
      middlewareMode: true
    },
    appType: 'spa'
  });
  app.use(vite.middlewares);
}
const server = app.listen(port, '127.0.0.1', () => console.log(`M2 listo: http://localhost:${port}/prevencion (${store.mode})`));
let interval;
if (process.env.SENAMHI_SYNC === 'true' && store.pool) {
  let busy = false;
  const run = async () => {
    if (busy) return;
    busy = true;
    try {
      await synchronize(store);
    } finally {
      busy = false;
    }
  };
  await run();
  interval = setInterval(run, Math.max(1800000, Number(process.env.SYNC_INTERVAL_MS) || 1800000));
  interval.unref();
}
async function close() {
  clearInterval(interval);
  server.close();
  await vite?.close();
  await store.pool?.end();
  process.exit(0);
}
process.on('SIGINT', close);
process.on('SIGTERM', close);
