/**
 * profile.js — Load, display, and update user profile data.
 */

import { getUsers, saveUsers, getSession, saveSession } from './storage.js';

/**
 * Load the full user record from persistent storage (always fresh).
 * @param {string} userId
 * @returns {Object|null}
 */
export function loadProfile(userId) {
  const users = getUsers();
  return users.find((u) => u.id === userId) ?? null;
}

/**
 * Persist profile changes for the given user.
 * Merges `updates` into the stored user record and refreshes session.
 *
 * @param {string} userId
 * @param {{ name?: string, bio?: string, profilePic?: string }} updates
 * @returns {{ ok: true, user: Object } | { ok: false, error: string }}
 */
export function updateProfile(userId, updates) {
  if (updates.name !== undefined && !updates.name.trim())
    return { ok: false, error: 'Name cannot be empty.' };

  const users   = getUsers();
  const idx     = users.findIndex((u) => u.id === userId);
  if (idx === -1) return { ok: false, error: 'User not found.' };

  // Merge only allowed fields
  const allowed = ['name', 'bio', 'profilePic'];
  const sanitized = Object.fromEntries(
    Object.entries(updates).filter(([k]) => allowed.includes(k))
  );

  users[idx] = { ...users[idx], ...sanitized };
  saveUsers(users);

  // Keep session in sync (password excluded)
  const { password: _pw, ...sessionUser } = users[idx];
  saveSession(sessionUser);

  return { ok: true, user: sessionUser };
}

/**
 * Convert a File object to a base64 data-URL.
 * @param {File} file
 * @returns {Promise<string>}
 */
export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Return initials (up to 2 chars) from a display name.
 * e.g. "Alice Bob" → "AB", "Charlie" → "C"
 */
export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}