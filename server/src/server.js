import { buildApp } from './app.js';
import { config } from './config.js';

const { app, server, io } = buildApp();

const PORT = config.port;
server.listen(PORT, () => {
  console.log(`[chatapp-server] listening on http://localhost:${PORT}`);
  console.log(`[chatapp-server] API root:   http://localhost:${PORT}/api`);
  console.log(`[chatapp-server] Health:     http://localhost:${PORT}/health`);
  console.log(`[chatapp-server] Socket.IO:  ws://localhost:${PORT}`);
});

const stop = () => {
  console.log('[chatapp-server] shutting down...');
  io.close();
  server.close();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);

export { app, server, io };