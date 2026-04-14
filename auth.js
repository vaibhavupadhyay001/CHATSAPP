/**
 * auth.js — Signup / Login / Logout logic
 * Pure functions; no DOM access (keeps it testable & reusable).
 */

import { getUsers, saveUsers, getSession, saveSession, clearSession } from './storage.js';

/** Generate a simple unique ID. */
const uid = () => `u_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

// ── Validation helpers ─────────────────────────────────────────────────────

/** Basic email format check. */
export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

/** Returns a validation error string or null if valid. */
export function validateSignup({ name, email, password }) {
  if (!name.trim())            return 'Name is required.';
  if (!isValidEmail(email))    return 'Enter a valid email address.';
  if (password.length < 6)     return 'Password must be at least 6 characters.';
  return null;
}

// ── Core auth functions ────────────────────────────────────────────────────

/**
 * Register a new user.
 * @returns {{ ok: true, user: Object } | { ok: false, error: string }}
 */
export function signup({ name, email, password }) {
  const error = validateSignup({ name, email, password });
  if (error) return { ok: false, error };

  const users = getUsers();
  const exists = users.some((u) => u.email.toLowerCase() === email.toLowerCase().trim());
  if (exists) return { ok: false, error: 'An account with this email already exists.' };

  const user = {
    id: uid(),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,           // In a real app this would be hashed
    bio: '',
    profilePic: '',
    createdAt: Date.now(),
  };

  saveUsers([...users, user]);
  return { ok: true, user };
}

/**
 * Authenticate an existing user.
 * @returns {{ ok: true, user: Object } | { ok: false, error: string }}
 */
export function login({ email, password }) {
  if (!email.trim() || !password)
    return { ok: false, error: 'Please fill in all fields.' };

  const users = getUsers();
  const user  = users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase().trim() && u.password === password
  );

  if (!user) return { ok: false, error: 'Incorrect email or password.' };

  // Persist session (omit password from session object)
  const { password: _pw, ...sessionUser } = user;
  saveSession(sessionUser);
  return { ok: true, user: sessionUser };
}

/** Clear the active session and redirect to login. */
export function logout() {
  clearSession();
  window.location.href = 'index.html';
}

/**
 * Return the current session user, or null.
 * Useful for route-guarding pages.
 */
export function getCurrentUser() {
  return getSession();
}

/**
 * Guard a page — redirects to login if no active session.
 * Call at the top of chat.html's script.
 */
export function requireAuth() {
  if (!getCurrentUser()) {
    window.location.href = 'index.html';
  }
}