import type { SteadyHorizonStore } from '../types/tracker';
import {
  createDefaultCrisisContacts,
  createDefaultProfile,
  createSampleEntries,
  createSampleMedications,
} from './sampleData';

export const STORAGE_KEY = 'steady_horizon_store_v1';

export function createInitialStore(): SteadyHorizonStore {
  return {
    version: 1,
    profile: createDefaultProfile(),
    medications: [],
    entries: [],
    crisisContacts: createDefaultCrisisContacts(),
    todayAffirmation: null,
    favoriteAffirmations: [],
  };
}

export function loadStore(): SteadyHorizonStore {
  if (typeof window === 'undefined') {
    return createInitialStore();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialStore();
    const parsed = JSON.parse(raw) as Partial<SteadyHorizonStore>;
    return {
      version: 1,
      profile: { ...createDefaultProfile(), ...(parsed.profile ?? {}) },
      medications: Array.isArray(parsed.medications) ? parsed.medications : [],
      entries: Array.isArray(parsed.entries) ? parsed.entries : [],
      crisisContacts:
        Array.isArray(parsed.crisisContacts) && parsed.crisisContacts.length > 0
          ? parsed.crisisContacts
          : createDefaultCrisisContacts(),
      todayAffirmation: parsed.todayAffirmation ?? null,
      favoriteAffirmations: Array.isArray(parsed.favoriteAffirmations)
        ? parsed.favoriteAffirmations
        : [],
    };
  } catch {
    return createInitialStore();
  }
}

export function saveStore(store: SteadyHorizonStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function applySampleData(current: SteadyHorizonStore): SteadyHorizonStore {
  return {
    ...current,
    profile: {
      ...current.profile,
      name: current.profile.name || 'Maya',
      age: current.profile.age ?? 29,
      sex: current.profile.sex === 'prefer_not_to_say' ? 'female' : current.profile.sex,
      onboardingCompleted: true,
    },
    medications:
      current.medications.length > 0 ? current.medications : createSampleMedications(),
    entries: createSampleEntries(),
  };
}
