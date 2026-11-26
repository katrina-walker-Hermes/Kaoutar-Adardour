export type MoodState =
  | 'depressive'
  | 'low'
  | 'neutral'
  | 'irritable'
  | 'hypomanic'
  | 'mixed';

export type SeasonalTag = 'none' | 'seasonal-depression' | 'seasonal-hypomania';

export type SeasonContext = 'spring' | 'summer' | 'autumn' | 'winter';

export type SexOption = 'female' | 'male' | 'intersex_other' | 'prefer_not_to_say';

export type CycleTrackingOverride = 'auto' | 'show' | 'hide';

export type ThemePreference = 'auto' | 'locked_neutral' | 'preview';

export type NavTab = 'today' | 'log' | 'affirmations' | 'history' | 'profile';

export interface UserProfile {
  name: string;
  age: number | null;
  sex: SexOption;
  showCycleTrackingOverride: CycleTrackingOverride;
  themeMode: ThemePreference;
  previewMood: MoodState;
  onboardingCompleted: boolean;
  prefaceCollapsed: boolean;
}

export interface MedicationItem {
  id: string;
  name: string;
  dosage: string;
  scheduledTime: string;
  active: boolean;
}

export type MedicationStatus = 'taken' | 'missed' | 'delayed';

export interface MedicationLog {
  medicationId: string;
  name: string;
  dosage: string;
  status: MedicationStatus;
  takenTime: string;
  sideEffects: string;
}

export interface MoodEntry {
  state: MoodState;
  intensity: number; // 1-10
  energy: number; // 1-10
  seasonalTag: SeasonalTag;
  seasonContext: SeasonContext;
  daylightHoursNote: string;
  notes: string;
}

export interface SleepEntry {
  hoursSlept: number | null;
  quality: 'restorative' | 'fair' | 'fragmented' | 'poor' | '';
  bedtime: string;
  wakeTime: string;
  routineConsistent: boolean;
}

export interface PhysicalActivityEntry {
  performed: boolean;
  type: string;
  durationMinutes: number;
  intensity: 'gentle' | 'moderate' | 'vigorous';
  postImpact: 'better' | 'unchanged' | 'drained' | 'overstimulated';
  notes: string;
}

export interface DietTriggersEntry {
  caffeine: boolean;
  caffeineNote: string;
  refinedSugar: boolean;
  refinedSugarNote: string;
  ultraProcessed: boolean;
  ultraProcessedNote: string;
}

export type CyclePhase = 'menstrual' | 'follicular' | 'ovulation' | 'luteal' | 'unsure';
export type CycleFlow = 'none' | 'spotting' | 'light' | 'moderate' | 'heavy';

export interface MenstrualCycleEntry {
  tracked: boolean;
  cycleDay: number | null;
  phase: CyclePhase;
  flow: CycleFlow;
  symptoms: string[];
  notes: string;
}

export interface HobbyEntry {
  engaged: boolean;
  activities: string[];
  durationMinutes: number;
  emotionalImpact: 'grounding' | 'joyful' | 'neutral' | 'frustrating';
  notes: string;
}

export interface EmotionalShockEntry {
  occurred: boolean;
  intensity: number; // 1-10
  categories: string[];
  occurredAt: string;
  journal: string;
}

export interface PhysicalHealthEntry {
  hasIssues: boolean;
  issues: string[];
  severity: number; // 1-10
  notes: string;
}

export interface SafetyTrackingEntry {
  suicidalThoughts: boolean;
  suicidalAttempt: boolean;
  selfHarmThoughts: boolean;
  selfHarmAct: boolean;
  intensity: number; // 1-10
  context: string;
  reflection: string;
}

export interface DailyLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  createdAt: string; // ISO
  updatedAt: string; // ISO
  isQuickLog: boolean;
  mood: MoodEntry;
  sleep: SleepEntry;
  medications: MedicationLog[];
  physicalActivity: PhysicalActivityEntry;
  diet: DietTriggersEntry;
  cycle: MenstrualCycleEntry;
  hobbies: HobbyEntry;
  emotionalShock: EmotionalShockEntry;
  physicalHealth: PhysicalHealthEntry;
  safety: SafetyTrackingEntry;
}

export interface CrisisContact {
  id: string;
  name: string;
  role: string;
  contactInfo: string;
  notes: string;
  isSystemDefault?: boolean;
}

export interface SavedAffirmation {
  id: string;
  text: string;
  focusNote: string;
  groundingSuggestion: string;
  moodState: MoodState;
  safetyPrioritized: boolean;
  createdAt: string;
}

export interface SteadyHorizonStore {
  version: number;
  profile: UserProfile;
  medications: MedicationItem[];
  entries: DailyLogEntry[];
  crisisContacts: CrisisContact[];
  todayAffirmation: SavedAffirmation | null;
  favoriteAffirmations: SavedAffirmation[];
}
