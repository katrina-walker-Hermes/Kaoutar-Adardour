import type { DailyLogEntry, MoodState, SeasonContext, UserProfile } from '../types/tracker';

export interface MoodPalette {
  state: MoodState;
  label: string;
  shortLabel: string;
  description: string;
  paletteName: string;
  cssVars: {
    '--bg-canvas': string;
    '--bg-surface': string;
    '--bg-muted': string;
    '--border-subtle': string;
    '--border-strong': string;
    '--text-primary': string;
    '--text-secondary': string;
    '--text-muted': string;
    '--accent': string;
    '--accent-hover': string;
    '--accent-soft': string;
    '--accent-ink': string;
  };
  chartColor: string;
}

export const MOOD_PALETTES: Record<MoodState, MoodPalette> = {
  neutral: {
    state: 'neutral',
    label: 'Neutral / Stable',
    shortLabel: 'Neutral',
    description: 'Steady baseline, grounded presence, balanced energy.',
    paletteName: 'Sage & Limestone',
    cssVars: {
      '--bg-canvas': '#f6f7f5',
      '--bg-surface': '#ffffff',
      '--bg-muted': '#edf0eb',
      '--border-subtle': '#dbe1d8',
      '--border-strong': '#bfc9ba',
      '--text-primary': '#1a2421',
      '--text-secondary': '#4b5a53',
      '--text-muted': '#67766f',
      '--accent': '#2f5d50',
      '--accent-hover': '#23493e',
      '--accent-soft': '#e5efe9',
      '--accent-ink': '#1e4238',
    },
    chartColor: '#2f5d50',
  },
  depressive: {
    state: 'depressive',
    label: 'Depressive',
    shortLabel: 'Depressive',
    description: 'Heavy mood, slowed energy, needing gentleness and low friction.',
    paletteName: 'Mist Indigo',
    cssVars: {
      '--bg-canvas': '#f4f6f9',
      '--bg-surface': '#ffffff',
      '--bg-muted': '#eaedf3',
      '--border-subtle': '#d6dce6',
      '--border-strong': '#b8c3d4',
      '--text-primary': '#1b2230',
      '--text-secondary': '#4a5568',
      '--text-muted': '#637085',
      '--accent': '#3b5278',
      '--accent-hover': '#2e4160',
      '--accent-soft': '#e7edf5',
      '--accent-ink': '#263854',
    },
    chartColor: '#3b5278',
  },
  low: {
    state: 'low',
    label: 'Low / Subdued',
    shortLabel: 'Low',
    description: 'Quietly fatigued, flat, or moving slowly through the day.',
    paletteName: 'Calm Harbor Blue',
    cssVars: {
      '--bg-canvas': '#f4f7f8',
      '--bg-surface': '#ffffff',
      '--bg-muted': '#e9eff2',
      '--border-subtle': '#d5dfe4',
      '--border-strong': '#b6c6cf',
      '--text-primary': '#19242b',
      '--text-secondary': '#475963',
      '--text-muted': '#61747f',
      '--accent': '#3c6173',
      '--accent-hover': '#2f4e5d',
      '--accent-soft': '#e5eff4',
      '--accent-ink': '#264250',
    },
    chartColor: '#3c6173',
  },
  irritable: {
    state: 'irritable',
    label: 'Irritable / Sensitive',
    shortLabel: 'Irritable',
    description: 'Sensory overwhelm, short fuse, or heightened tension.',
    paletteName: 'Muted Clay',
    cssVars: {
      '--bg-canvas': '#f8f5f3',
      '--bg-surface': '#ffffff',
      '--bg-muted': '#f1ebe7',
      '--border-subtle': '#e3d8d1',
      '--border-strong': '#ccb9ad',
      '--text-primary': '#281f1b',
      '--text-secondary': '#5d4c45',
      '--text-muted': '#76635b',
      '--accent': '#854b38',
      '--accent-hover': '#6d3c2c',
      '--accent-soft': '#f3e7e2',
      '--accent-ink': '#633526',
    },
    chartColor: '#854b38',
  },
  hypomanic: {
    state: 'hypomanic',
    label: 'Hypomanic / Elevated',
    shortLabel: 'Hypomanic',
    description: 'Accelerated thoughts, heightened drive, reduced need for sleep.',
    paletteName: 'Soft Ochre',
    cssVars: {
      '--bg-canvas': '#f8f6f1',
      '--bg-surface': '#ffffff',
      '--bg-muted': '#f1ede3',
      '--border-subtle': '#e2dac9',
      '--border-strong': '#cbc0a8',
      '--text-primary': '#262116',
      '--text-secondary': '#59503d',
      '--text-muted': '#726853',
      '--accent': '#855f1d',
      '--accent-hover': '#6b4c16',
      '--accent-soft': '#f3ecdc',
      '--accent-ink': '#5c4010',
    },
    chartColor: '#855f1d',
  },
  mixed: {
    state: 'mixed',
    label: 'Mixed / Agitated',
    shortLabel: 'Mixed',
    description: 'Low mood paired with restless, wired, or agitated energy.',
    paletteName: 'Soft Dusk Plum',
    cssVars: {
      '--bg-canvas': '#f7f5f8',
      '--bg-surface': '#ffffff',
      '--bg-muted': '#eeeaf1',
      '--border-subtle': '#ded6e4',
      '--border-strong': '#c4b8ce',
      '--text-primary': '#231c29',
      '--text-secondary': '#55495f',
      '--text-muted': '#6f617a',
      '--accent': '#634773',
      '--accent-hover': '#4f385c',
      '--accent-soft': '#eee8f3',
      '--accent-ink': '#463053',
    },
    chartColor: '#634773',
  },
};

export function shouldShowCycleTracking(profile: UserProfile): boolean {
  if (profile.showCycleTrackingOverride === 'show') return true;
  if (profile.showCycleTrackingOverride === 'hide') return false;
  return profile.sex === 'female' || profile.sex === 'intersex_other';
}

export function getSortedEntriesDesc(entries: DailyLogEntry[]): DailyLogEntry[] {
  return [...entries].sort((a, b) => {
    const dateCmp = b.date.localeCompare(a.date);
    if (dateCmp !== 0) return dateCmp;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function resolveActiveMoodTheme(
  profile: UserProfile,
  entries: DailyLogEntry[]
): MoodState {
  if (profile.themeMode === 'locked_neutral') {
    return 'neutral';
  }
  if (profile.themeMode === 'preview') {
    return profile.previewMood || 'neutral';
  }
  const sorted = getSortedEntriesDesc(entries);
  if (sorted.length === 0) {
    return 'neutral';
  }
  return sorted[0].mood.state;
}

export function inferCurrentSeason(dateStr?: string): SeasonContext {
  const date = dateStr ? new Date(`${dateStr}T12:00:00`) : new Date();
  const month = date.getMonth() + 1;
  if (month >= 3 && month <= 5) return 'spring';
  if (month >= 6 && month <= 8) return 'summer';
  if (month >= 9 && month <= 11) return 'autumn';
  return 'winter';
}
