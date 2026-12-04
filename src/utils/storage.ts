import {STORAGE_KEY} from '../constants/demoStudent';
import type {PathPilotState} from '../types';
import {persistedStateSchema} from './schemas';

/**
 * Loads and validates persisted PathPilot state from localStorage, falling back cleanly on error.
 *
 * @param fallbackState - State returned when storage is empty, invalid, or unavailable.
 * @param storageKey - Optional storage key override.
 * @returns Validated PathPilotState.
 */
export function loadAppState(
  fallbackState: PathPilotState,
  storageKey: string = STORAGE_KEY,
): PathPilotState {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return fallbackState;
    }
    const parsed: unknown = JSON.parse(raw);
    const validated = persistedStateSchema.safeParse(parsed);
    if (!validated.success) {
      return fallbackState;
    }
    return validated.data;
  } catch {
    return fallbackState;
  }
}

/**
 * Persists PathPilot state to localStorage safely.
 *
 * @param state - Current PathPilot state to save.
 * @param storageKey - Optional storage key override.
 * @returns True if persistence succeeded, false otherwise.
 */
export function saveAppState(state: PathPilotState, storageKey: string = STORAGE_KEY): boolean {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Clears persisted PathPilot state from localStorage and returns a fresh initial state.
 *
 * @param initialState - Clean initial state to return after clearing storage.
 * @param storageKey - Optional storage key override.
 * @returns Fresh PathPilotState.
 */
export function resetAppState(
  initialState: PathPilotState,
  storageKey: string = STORAGE_KEY,
): PathPilotState {
  try {
    window.localStorage.removeItem(storageKey);
  } catch {
    // Ignore storage removal errors in restricted environments
  }
  return initialState;
}
