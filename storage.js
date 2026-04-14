/**
 * storage.js — Centralized localStorage abstraction
 * All reads/writes go through here to keep persistence logic in one place.
 */

const KEYS = {
  USERS: 'chatapp_users',
  SESSION: 'chatapp_session',
  MESSAGES: 'chatapp_messages',
};

/**
 * Write any value to localStorage under a given key.
 * @param {string} key
 * @param {*} value — will be JSON-serialized
 */
export function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`[storage] Failed to save "${key}":`, err);
  }
}

/**
 * Read and JSON-parse a value from localStorage.
 * Returns `defaultValue` if the key is missing or parse fails.
 * @param {string} key
 * @param {*} defaultValue
 */
export function getData(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : defaultValue;
  } catch (err) {
    console.error(`[storage] Failed to read "${key}":`, err);
    return defaultValue;
  }
}

/** Remove a key entirely from localStorage. */
export function removeData(key) {
  localStorage.removeItem(key);
}

// ── Typed helpers ──────────────────────────────────────────────────────────

export const getUsers    = ()        => getData(KEYS.USERS, []);
export const saveUsers   = (users)   => saveData(KEYS.USERS, users);

export const getSession  = ()        => getData(KEYS.SESSION, null);
export const saveSession = (user)    => saveData(KEYS.SESSION, user);
export const clearSession= ()        => removeData(KEYS.SESSION);

export const getMessages = ()        => getData(KEYS.MESSAGES, []);
export const saveMessages= (msgs)    => saveData(KEYS.MESSAGES, msgs);