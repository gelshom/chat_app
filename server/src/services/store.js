import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { config } from '../config.js';

/**
 * Lightweight JSON document store.
 *
 * For production you can swap this module for PostgreSQL / MongoDB / Redis.
 * Every function keeps the same shape so the rest of the server does not care.
 */
const DATA_DIR = path.dirname(config.dbFile);

// A tiny write lock so concurrent requests cannot corrupt the JSON file.
let writing = false;
const queue = [];

function ensureDirs() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

function now() {
  return new Date().toISOString();
}

/** Fresh database state — no built-in/demo users. */
function seedData() {
  return {
    users: [],
    friends: [],
    friendRequests: [],
    followers: [],
    following: [],
    blocks: [],
    chats: [],
    messages: [],
    notifications: [],
    stories: [],
    highlights: [],
    refreshTokens: [],
    resetTokens: [],
    devices: [],
    settings: {},
    presence: {},
  };
}

function read() {
  ensureDirs();
  if (!fs.existsSync(config.dbFile)) return write(seedData());
  try {
    return JSON.parse(fs.readFileSync(config.dbFile, 'utf8'));
  } catch (err) {
    console.error('[store] Corrupt DB file, re-initialising.', err);
    return write(seedData());
  }
}

function write(data) {
  ensureDirs();
  const tmp = config.dbFile + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmp, config.dbFile);
  return data;
}

/**
 * Run `mutator` on a consistent snapshot and persist the result.
 * This is safe to call concurrently from many requests / socket events.
 */
export function update(mutator) {
  if (writing) {
    return new Promise((resolve, reject) => {
      queue.push({ mutator, resolve, reject });
    });
  }
  writing = true;
  try {
    const data = read();
    const next = mutator(structuredClone(data));
    write(next);
    writing = false;
    drainQueue();
    return next;
  } catch (err) {
    writing = false;
    drainQueue();
    throw err;
  }
}

function drainQueue() {
  if (writing || !queue.length) return;
  const task = queue.shift();
  try {
    const data = read();
    const next = task.mutator(structuredClone(data));
    write(next);
    writing = false;
    task.resolve(next);
  } catch (err) {
    writing = false;
    task.reject(err);
  }
  drainQueue();
}

/** Read-only snapshot. */
export function getData() {
  return read();
}

/** Create a unique id with an optional prefix. */
export function genId(prefix = 'id') {
  return `${prefix}-${crypto.randomUUID()}`;
}

export function hashEmail(email) {
  return Buffer.from(String(email).trim().toLowerCase()).toString('base64url');
}

export { now };