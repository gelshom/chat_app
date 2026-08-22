import { api } from './api';

export async function register(email, password, username) {
  const res = await api.post('/auth/register', { email, password, username });
  const { accessToken, refreshToken, user } = res;
  localStorage.setItem('chatapp-token', accessToken);
  localStorage.setItem('chatapp-refresh', refreshToken);
  localStorage.setItem('chatapp-user', JSON.stringify(user));
  return user;
}

export async function login(identifier, password) {
  const res = await api.post('/auth/login', { identifier, password });
  const { accessToken, refreshToken, user } = res;
  localStorage.setItem('chatapp-token', accessToken);
  localStorage.setItem('chatapp-refresh', refreshToken);
  localStorage.setItem('chatapp-user', JSON.stringify(user));
  return user;
}

export async function loginGoogle() {
  const res = await api.post('/auth/google', { googleId: 'google-demo', email: 'demo@test.com', name: 'Demo User' });
  const { accessToken, refreshToken, user } = res;
  localStorage.setItem('chatapp-token', accessToken);
  localStorage.setItem('chatapp-refresh', refreshToken);
  localStorage.setItem('chatapp-user', JSON.stringify(user));
  return user;
}

export const logout = async () => {
  await api.post('/auth/logout').catch(() => {});
  localStorage.removeItem('chatapp-token');
  localStorage.removeItem('chatapp-refresh');
  localStorage.removeItem('chatapp-user');
};

export const resetPassword = async () => {};
