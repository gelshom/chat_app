import http from 'http';
import { spawn } from 'child_process';

const server = spawn('node', ['src/server.js'], {
  cwd: 'C:\\Users\\CELL RWEZAMENYO I\\Desktop\\chat app\\server',
  shell: true,
  shell_args: ['-Command', 'Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass; node src/server.js'],
  stdio: ['pipe', 'pipe', 'pipe']
});

let serverOutput = '';
server.stdout.on('data', (data) => {
  serverOutput += data.toString();
  console.log('[SERVER]', data.toString().trim());
});

server.stderr.on('data', (data) => {
  console.log('[SERVER ERR]', data.toString().trim());
});

server.on('close', (code) => {
  console.log('Server exited with code', code);
});

server.on('error', (err) => {
  console.error('Failed to start server:', err);
});

setTimeout(() => {
  console.log('Making request to /health...');
  http.get('http://localhost:4000/health', (res) => {
    let body = '';
    res.on('data', (d) => body += d);
    res.on('end', () => console.log('Health Status:', res.statusCode, body));
  }).on('error', (e) => console.error('Health error:', e.message));

  setTimeout(() => {
    console.log('Making request to /api/auth/register...');
    const data = JSON.stringify({ email: 'test@test.com', password: '123456', username: 'testuser' });
    const req = http.request({
      hostname: 'localhost',
      port: 4000,
      path: '/api/auth/register',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(data)
      }
    }, (res) => {
      let body = '';
      res.on('data', (d) => body += d);
      res.on('end', () => console.log('Register Status:', res.statusCode, body));
    });
    req.on('error', (e) => console.error('Register error:', e.message));
    req.write(data);
    req.end();
  }, 1000);
}, 3000);

setTimeout(() => {
  console.log('Shutting down...');
  server.kill('SIGTERM');
  process.exit(0);
}, 15000);
