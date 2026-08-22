import http from 'http';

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
  const ts = Date.now();
  const aliceEmail = `alice-${ts}@test.com`;
  const bobEmail = `bob-${ts}@test.com`;

  console.log('Register Alice...');
  const alice = await request('/api/auth/register', 'POST', {
    email: aliceEmail,
    password: '123456',
    username: `alice-${ts}`,
  });
  const aliceToken = alice.data.accessToken;

  console.log('Register Bob...');
  const bob = await request('/api/auth/register', 'POST', {
    email: bobEmail,
    password: '123456',
    username: `bob-${ts}`,
  });
  const bobToken = bob.data.accessToken;
  const bobUid = bob.data.user.uid;

  console.log('Alice sends request to Bob...');
  await request('/api/friends/request/' + bobUid, 'POST', null, aliceToken);

  console.log('Bob accepts...');
  const reqs = await request('/api/friends/requests', 'GET', null, bobToken);
  const requestId = reqs.data.requests[0].id;
  await request('/api/friends/requests/' + requestId + '/accept', 'POST', null, bobToken);

  console.log('\n=== Bob checks friends list ===');
  const bobFriends = await request('/api/friends', 'GET', null, bobToken);
  console.log('Bob friends count:', bobFriends.data.friends.length);
  if (bobFriends.data.friends.length > 0) {
    const f = bobFriends.data.friends[0];
    console.log('Bob friend object keys:', Object.keys(f));
    console.log('Bob friend.username:', f.friend?.username);
    console.log('Bob friend.displayName:', f.friend?.displayName);
    console.log('Bob friend.isOnline:', f.friend?.isOnline);
  }

  console.log('\n=== Alice checks friends list ===');
  const aliceFriends = await request('/api/friends', 'GET', null, aliceToken);
  console.log('Alice friends count:', aliceFriends.data.friends.length);
  if (aliceFriends.data.friends.length > 0) {
    const f = aliceFriends.data.friends[0];
    console.log('Alice friend object keys:', Object.keys(f));
    console.log('Alice friend.username:', f.friend?.username);
    console.log('Alice friend.displayName:', f.friend?.displayName);
    console.log('Alice friend.isOnline:', f.friend?.isOnline);
  }
}

main().catch(console.error);
