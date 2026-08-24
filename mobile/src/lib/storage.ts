import AsyncStorage from '@react-native-async-storage/async-storage';

// Thin, never-throw JSON wrapper around AsyncStorage. Every persisted slice in
// this app is a mock stand-in for a real backend call, so a storage failure
// should degrade to "start fresh" rather than crash the app.
export async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function saveJSON<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Best-effort persistence only; in-memory state remains the source of truth for this session.
  }
}

export const StorageKeys = {
  auth: 'nearby:auth:v1',
  appData: 'nearby:appdata:v1',
} as const;
