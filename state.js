/**
 * state.js — Central application state.
 * A single source of truth synced to localStorage on mutation.
 */

import { getSession, saveSession } from './storage.js';

/** @type {{ currentUser: Object|null }} */
const _state = {
  currentUser: null,
};

/** Read the entire state (returns a shallow copy). */
export function getState() {
  return { ..._state };
}

/** Initialise state from the persisted session. */
export function initState() {
  _state.currentUser = getSession();
}

/**
 * Update one or more top-level state properties.
 * Automatically syncs `currentUser` back to localStorage.
 * @param {Partial<typeof _state>} patch
 */
export function setState(patch) {
  Object.assign(_state, patch);

  if ('currentUser' in patch) {
    if (patch.currentUser) {
      saveSession(patch.currentUser);
    }
  }
}