const http = require('http');

function request(path, method = 'GET', body = null, token = null) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
    if (data) headers['Content-Length'] = Buffer.byteLength(data);

    const req = http.request({
      hostname: 'localhost',
      port: 4000,
      path,
      method,
      headers,
    }, (res) => {
      let body = '';
      res.on('data', (d) => body += d);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body) });
        } catch {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });
    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

async function main() {
  console.log('1. Register Alice...');
  const alice = await request('/api/auth/register', 'POST', {
    email: 'alice@test.com',
    password: '123456',
    username: 'alice',
  });
  console.log('Alice status:', alice.status);
  const aliceToken = alice.data.accessToken;

  console.log('\n2. Register Bob...');
  const bob = await request('/api/auth/register', 'POST', {
    email: 'bob@test.com',
    password: '123456',
    username: 'bob',
  });
  console.log('Bob status:', bob.status);
  const bobToken = bob.data.accessToken;
  const bobUid = bob.data.user.uid;

  console.log('\n3. Alice sends friend request to Bob...');
  const req1 = await request('/api/friends/request/' + bobUid, 'POST', null, aliceToken);
  console.log('Request status:', req1.status, req1.data);

  console.log('\n4. Bob checks incoming requests...');
  const reqs = await request('/api/friends/requests', 'GET', null, bobToken);
  console.log('Bob requests:', reqs.status, JSON.stringify(reqs.data.requests, null, 2));

  console.log('\n5. Bob accepts Alice request...');
  const requestId = reqs.data.requests[0].id;
  const accept = await request('/api/friends/requests/' + requestId + '/accept', 'POST', null, bobToken);
  console.log('Accept status:', accept.status, accept.data);

  console.log('\n6. Alice checks her notifications...');
  const notifs = await request('/api/notifications', 'GET', null, aliceToken);
  console.log('Alice notifications:', JSON.stringify(notifs.data.notifications, null, 2));

  console.log('\n7. Create direct chat between Alice and Bob...');
  const chat = await request('/api/chats/direct/' + bobUid, 'POST', null, aliceToken);
  console.log('Chat status:', chat.status, chat.data);

  console.log('\n8. Alice sends message to Bob...');
  const chatId = chat.data.chat.chatId;
  const msg = await request('/api/messages/' + chatId + '/messages', 'POST', { text: 'Hey Bob!' }, aliceToken);
  console.log('Message status:', msg.status, msg.data);

  console.log('\n9. Bob reads messages...');
  const msgs = await request('/api/messages/' + chatId + '/messages', 'GET', null, bobToken);
  console.log('Messages:', JSON.stringify(msgs.data.messages, null, 2));

  console.log('\nDone!');
}

main().catch(console.error);
