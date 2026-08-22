import { getData, update, genId, now } from '../services/store.js';
import { signAccessToken, signRefreshToken } from '../services/token.service.js';
import { ApiError } from '../middleware/error.js';
import { publicUser } from '../utils/public.js';

function defaultSettings() {
  return { notifyMessages: true, notifyFriends: true, notifyGroups: true, readReceipts: true, darkMode: 'system' };
}

function storeSession(userId, token, request) {
  return update((d) => {
    const deviceName = request?.headers?.['user-agent'] || 'Unknown device';
    d.devices.push({
      id: genId('dev'),
      userId,
      name: String(deviceName).slice(0, 120),
      ip: request?.ip || null,
      createdAt: now(),
      lastActive: now(),
    });
    const deviceId = d.devices[d.devices.length - 1].id;
    d.refreshTokens.push({
      id: genId('rt'), userId, token, deviceId,
      createdAt: now(),
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      revoked: false,
    });
    return d;
  });
}

/**
 * OAuth verification happens client-side (Google SDK / Firebase). The client
 * sends the verified payload and we upsert a local account bound to googleId.
 */
export async function googleAuth(req, res) {
  const { googleId, email, name, photoURL } = req.body || {};
  if (!googleId) throw new ApiError(400, 'googleId is required.');

  const data = getData();
  let user = data.users.find(
    (u) => u.googleId === googleId || (email && u.email?.toLowerCase() === String(email).toLowerCase())
  );

  if (!user) {
    const baseUsername = String(name || 'user').trim().toLowerCase().replace(/\s+/g, '');
    let username = baseUsername || 'user';
    let n = 1;
    while (data.users.some((u) => u.username === username)) username = `${baseUsername}${n++}`;

    user = {
      uid: genId('u'),
      googleId,
      username,
      displayName: name || email?.split('@')[0] || 'New user',
      email: email ? String(email).trim().toLowerCase() : null,
      phone: null,
      password: null,
      photoURL: photoURL || '',
      bio: '',
      isOnline: true,
      lastSeen: now(),
      createdAt: now(),
      emailVerified: true,
      role: 'user',
    };
    update((d) => {
      d.users.push(user);
      d.settings[user.uid] = defaultSettings();
      return d;
    });
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, null);
  await storeSession(user.uid, refreshToken, req);

  res.json({
    ok: true,
    message: 'Signed in with Google.',
    user: publicUser(user, getData(), user.uid),
    accessToken,
    refreshToken,
  });
}