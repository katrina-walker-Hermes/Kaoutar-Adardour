import type {
  CrisisContact,
  DailyLogEntry,
  MedicationItem,
  UserProfile,
} from '../types/tracker';

export function createDefaultProfile(): UserProfile {
  return {
    name: '',
    age: null,
    sex: 'prefer_not_to_say',
    showCycleTrackingOverride: 'auto',
    themeMode: 'auto',
    previewMood: 'neutral',
    onboardingCompleted: false,
    prefaceCollapsed: false,
  };
}

export function createDefaultCrisisContacts(): CrisisContact[] {
  return [
    {
      id: 'crisis-988',
      name: '988 Suicide & Crisis Lifeline (US & Canada)',
      role: '24/7 Free & Confidential Crisis Support',
      contactInfo: 'Call or text 988',
      notes: 'Available 24/7 for emotional distress, suicidal thoughts, or immediate grounding support.',
      isSystemDefault: true,
    },
    {
      id: 'crisis-text',
      name: 'Crisis Text Line',
      role: 'Text-Based Support',
      contactInfo: 'Text HOME to 741741 (US/CA) or 85258 (UK)',
      notes: 'Quiet text support when speaking out loud feels too overwhelming.',
      isSystemDefault: true,
    },
    {
      id: 'crisis-intl',
      name: 'International Helplines Directory',
      role: 'Global Local Services',
      contactInfo: 'findahelpline.com (or local emergency 112 / 999 / 911)',
      notes: 'Find free, confidential crisis lines in your country.',
      isSystemDefault: true,
    },
  ];
}

export function createSampleMedications(): MedicationItem[] {
  return [
    {
      id: 'med-lamotrigine',
      name: 'Lamotrigine',
      dosage: '150 mg',
      scheduledTime: '08:30',
      active: true,
    },
    {
      id: 'med-quetiapine',
      name: 'Quetiapine',
      dosage: '50 mg',
      scheduledTime: '22:00',
      active: true,
    },
  ];
}

function isoDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export function createSampleEntries(): DailyLogEntry[] {
  const baseDefs: Array<{
    daysAgo: number;
    mood: DailyLogEntry['mood']['state'];
    intensity: number;
    energy: number;
    seasonal: DailyLogEntry['mood']['seasonalTag'];
    sleep: number;
    sleepQ: DailyLogEntry['sleep']['quality'];
    medTaken: boolean;
    caffeine: boolean;
    sugar: boolean;
    processed: boolean;
    activity: string;
    activityMin: number;
    impact: DailyLogEntry['physicalActivity']['postImpact'];
    cycleDay: number;
    phase: DailyLogEntry['cycle']['phase'];
    hobby: string[];
    issues: string[];
    shock?: { intensity: number; cat: string[]; journal: string };
    note: string;
  }> = [
    {
      daysAgo: 13,
      mood: 'low',
      intensity: 6,
      energy: 3,
      seasonal: 'seasonal-depression',
      sleep: 9.0,
      sleepQ: 'fragmented',
      medTaken: true,
      caffeine: true,
      sugar: true,
      processed: false,
      activity: 'Gentle Stretching',
      activityMin: 15,
      impact: 'better',
      cycleDay: 26,
      phase: 'luteal',
      hobby: ['Reading'],
      issues: ['Fatigue'],
      note: 'Darker November mornings made getting out of bed slow.',
    },
    {
      daysAgo: 11,
      mood: 'depressive',
      intensity: 7,
      energy: 2,
      seasonal: 'seasonal-depression',
      sleep: 9.5,
      sleepQ: 'poor',
      medTaken: true,
      caffeine: false,
      sugar: true,
      processed: true,
      activity: 'Rest Day',
      activityMin: 0,
      impact: 'unchanged',
      cycleDay: 28,
      phase: 'luteal',
      hobby: ['Listening to Music'],
      issues: ['Headache', 'Menstrual cramps'],
      note: 'Kept expectations minimal today and drank warm tea.',
    },
    {
      daysAgo: 9,
      mood: 'neutral',
      intensity: 5,
      energy: 5,
      seasonal: 'none',
      sleep: 7.5,
      sleepQ: 'fair',
      medTaken: true,
      caffeine: false,
      sugar: false,
      processed: false,
      activity: 'Neighborhood Walk',
      activityMin: 25,
      impact: 'better',
      cycleDay: 2,
      phase: 'menstrual',
      hobby: ['Sketching'],
      issues: ['Menstrual cramps'],
      note: 'Morning sunlight walk helped lift some fog.',
    },
    {
      daysAgo: 7,
      mood: 'irritable',
      intensity: 6,
      energy: 6,
      seasonal: 'none',
      sleep: 6.0,
      sleepQ: 'fragmented',
      medTaken: true,
      caffeine: true,
      sugar: false,
      processed: true,
      activity: 'Strength Workout',
      activityMin: 35,
      impact: 'better',
      cycleDay: 4,
      phase: 'menstrual',
      hobby: ['Playing Music'],
      issues: ['IBS flare'],
      shock: {
        intensity: 7,
        cat: ['Work / Deadline Pressure'],
        journal: 'Unexpected conflict in a team meeting left my chest tight for hours. Took ten quiet minutes afterward before replying.',
      },
      note: 'Sensory overwhelm after afternoon coffee and meeting stress.',
    },
    {
      daysAgo: 5,
      mood: 'neutral',
      intensity: 4,
      energy: 6,
      seasonal: 'none',
      sleep: 7.8,
      sleepQ: 'restorative',
      medTaken: true,
      caffeine: false,
      sugar: false,
      processed: false,
      activity: 'Walking',
      activityMin: 30,
      impact: 'better',
      cycleDay: 6,
      phase: 'follicular',
      hobby: ['Painting', 'Writing'],
      issues: [],
      note: 'Steady rhythm, cooked dinner from scratch, slept well.',
    },
    {
      daysAgo: 3,
      mood: 'hypomanic',
      intensity: 7,
      energy: 8,
      seasonal: 'seasonal-hypomania',
      sleep: 5.2,
      sleepQ: 'fair',
      medTaken: true,
      caffeine: true,
      sugar: true,
      processed: false,
      activity: 'Brisk Run',
      activityMin: 40,
      impact: 'overstimulated',
      cycleDay: 8,
      phase: 'follicular',
      hobby: ['Painting', 'Writing'],
      issues: [],
      note: 'Ideas racing late into the night; paused caffeine early tomorrow.',
    },
    {
      daysAgo: 1,
      mood: 'neutral',
      intensity: 5,
      energy: 6,
      seasonal: 'none',
      sleep: 7.4,
      sleepQ: 'restorative',
      medTaken: true,
      caffeine: false,
      sugar: false,
      processed: false,
      activity: 'Yoga / Mobility',
      activityMin: 20,
      impact: 'better',
      cycleDay: 10,
      phase: 'follicular',
      hobby: ['Reading'],
      issues: [],
      note: 'Back to evening wind-down at 22:00. Feeling more anchored.',
    },
  ];

  return baseDefs.map((d, idx) => {
    const date = isoDaysAgo(d.daysAgo);
    const iso = `${date}T19:30:00.000Z`;
    return {
      id: `sample-${idx + 1}`,
      date,
      createdAt: iso,
      updatedAt: iso,
      isQuickLog: false,
      mood: {
        state: d.mood,
        intensity: d.intensity,
        energy: d.energy,
        seasonalTag: d.seasonal,
        seasonContext: 'autumn',
        daylightHoursNote: 'Shorter daylight (~9.5h)',
        notes: d.note,
      },
      sleep: {
        hoursSlept: d.sleep,
        quality: d.sleepQ,
        bedtime: '22:45',
        wakeTime: '06:30',
        routineConsistent: d.sleep >= 7,
      },
      medications: [
        {
          medicationId: 'med-lamotrigine',
          name: 'Lamotrigine',
          dosage: '150 mg',
          status: d.medTaken ? 'taken' : 'missed',
          takenTime: '08:30',
          sideEffects: '',
        },
        {
          medicationId: 'med-quetiapine',
          name: 'Quetiapine',
          dosage: '50 mg',
          status: d.medTaken ? 'taken' : 'delayed',
          takenTime: '22:05',
          sideEffects: '',
        },
      ],
      physicalActivity: {
        performed: d.activity !== 'Rest Day',
        type: d.activity,
        durationMinutes: d.activityMin,
        intensity: d.activityMin >= 35 ? 'vigorous' : 'gentle',
        postImpact: d.impact,
        notes: '',
      },
      diet: {
        caffeine: d.caffeine,
        caffeineNote: d.caffeine ? '1 cup coffee before noon' : '',
        refinedSugar: d.sugar,
        refinedSugarNote: d.sugar ? 'Afternoon pastry' : '',
        ultraProcessed: d.processed,
        ultraProcessedNote: d.processed ? 'Packaged snack' : '',
      },
      cycle: {
        tracked: true,
        cycleDay: d.cycleDay,
        phase: d.phase,
        flow: d.phase === 'menstrual' ? 'moderate' : 'none',
        symptoms: d.issues.includes('Menstrual cramps') ? ['Cramps'] : [],
        notes: '',
      },
      hobbies: {
        engaged: d.hobby.length > 0,
        activities: d.hobby,
        durationMinutes: 35,
        emotionalImpact: 'grounding',
        notes: '',
      },
      emotionalShock: {
        occurred: Boolean(d.shock),
        intensity: d.shock?.intensity ?? 1,
        categories: d.shock?.cat ?? [],
        occurredAt: d.shock ? `${date}T14:15` : '',
        journal: d.shock?.journal ?? '',
      },
      physicalHealth: {
        hasIssues: d.issues.length > 0,
        issues: d.issues,
        severity: d.issues.length > 0 ? 4 : 1,
        notes: '',
      },
      safety: {
        suicidalThoughts: false,
        suicidalAttempt: false,
        selfHarmThoughts: false,
        selfHarmAct: false,
        intensity: 1,
        context: '',
        reflection: '',
      },
    };
  });
}
