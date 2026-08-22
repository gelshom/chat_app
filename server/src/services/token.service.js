import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function signAccessToken(user) {
  return jwt.sign(
    { sub: user.uid, role: user.role || 'user', type: 'access' },
    config.jwtAccessSecret,
    { expiresIn: config.jwtAccessTtl }
  );
}

export function signRefreshToken(user, deviceId) {
  return jwt.sign(
    { sub: user.uid, type: 'refresh', device: deviceId },
    config.jwtRefreshSecret,
    { expiresIn: config.jwtRefreshTtl }
  );
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.jwtAccessSecret);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.jwtRefreshSecret);
}