import type {
  DailyLogEntry,
  MoodState,
  SafetyTrackingEntry,
  SeasonalTag,
  UserProfile,
} from '../types/tracker';
import { getSortedEntriesDesc, MOOD_PALETTES } from './theme';

export function hasSafetyRisk(safety?: SafetyTrackingEntry | null): boolean {
  if (!safety) return false;
  return Boolean(
    safety.suicidalThoughts ||
      safety.suicidalAttempt ||
      safety.selfHarmThoughts ||
      safety.selfHarmAct
  );
}

export interface SupportBannerStatus {
  show: boolean;
  reason: 'safety_active' | 'safety_recent' | 'shock_high' | 'none';
  details: string;
}

export function evaluateSupportBanner(
  entries: DailyLogEntry[],
  draftSafety?: SafetyTrackingEntry | null,
  draftShock?: { occurred: boolean; intensity: number } | null,
  referenceNowMs: number = Date.now()
): SupportBannerStatus {
  if (hasSafetyRisk(draftSafety)) {
    return {
      show: true,
      reason: 'safety_active',
      details:
        'You do not have to carry this alone right now. Grounding steps and your support contacts are right here.',
    };
  }

  if (draftShock?.occurred && draftShock.intensity >= 7) {
    return {
      show: true,
      reason: 'shock_high',
      details:
        'High-intensity emotional shocks can ripple through the nervous system. Take a slow breath and use a grounding anchor below.',
    };
  }

  const sorted = getSortedEntriesDesc(entries);
  const fortyEightHoursMs = 48 * 60 * 60 * 1000;

  for (const entry of sorted.slice(0, 5)) {
    const entryMs = new Date(entry.updatedAt || entry.createdAt).getTime();
    const isRecent = !Number.isNaN(entryMs) && referenceNowMs - entryMs <= fortyEightHoursMs;
    if (isRecent && hasSafetyRisk(entry.safety)) {
      return {
        show: true,
        reason: 'safety_recent',
        details:
          'You logged safety concerns recently. Keep gentle support and grounding steps close by today.',
      };
    }
  }

  if (sorted[0]?.emotionalShock.occurred && sorted[0].emotionalShock.intensity >= 7) {
    const latestMs = new Date(sorted[0].updatedAt || sorted[0].createdAt).getTime();
    if (!Number.isNaN(latestMs) && referenceNowMs - latestMs <= fortyEightHoursMs) {
      return {
        show: true,
        reason: 'shock_high',
        details:
          'A heavy emotional shock was logged recently. Be extra patient with your energy and reach out if you need company.',
      };
    }
  }

  return { show: false, reason: 'none', details: '' };
}

export interface PatternInsights {
  totalEntries: number;
  avgMoodIntensity: number | null;
  avgEnergy: number | null;
  avgSleepHours: number | null;
  medicationAdherencePct: number | null;
  seasonalDepressionCount: number;
  seasonalHypomaniaCount: number;
  shockCount: number;
  safetyCount: number;
  physicalIssueCount: number;
  dietCorrelations: {
    trigger: 'caffeine' | 'refinedSugar' | 'ultraProcessed';
    label: string;
    daysWith: number;
    daysWithout: number;
    avgEnergyWith: number | null;
    avgEnergyWithout: number | null;
    avgIntensityWith: number | null;
    avgIntensityWithout: number | null;
  }[];
  cyclePhaseSummary: {
    phase: string;
    count: number;
    avgMoodIntensity: number;
    avgEnergy: number;
  }[];
}

function roundOne(val: number): number {
  return Math.round(val * 10) / 10;
}

export function computePatternInsights(entries: DailyLogEntry[]): PatternInsights {
  const totalEntries = entries.length;
  if (totalEntries === 0) {
    return {
      totalEntries: 0,
      avgMoodIntensity: null,
      avgEnergy: null,
      avgSleepHours: null,
      medicationAdherencePct: null,
      seasonalDepressionCount: 0,
      seasonalHypomaniaCount: 0,
      shockCount: 0,
      safetyCount: 0,
      physicalIssueCount: 0,
      dietCorrelations: [],
      cyclePhaseSummary: [],
    };
  }

  const avgMoodIntensity = roundOne(
    entries.reduce((sum, e) => sum + e.mood.intensity, 0) / totalEntries
  );
  const avgEnergy = roundOne(
    entries.reduce((sum, e) => sum + e.mood.energy, 0) / totalEntries
  );

  const sleepEntries = entries.filter((e) => e.sleep.hoursSlept !== null);
  const avgSleepHours =
    sleepEntries.length > 0
      ? roundOne(
          sleepEntries.reduce((sum, e) => sum + (e.sleep.hoursSlept ?? 0), 0) /
            sleepEntries.length
        )
      : null;

  let totalMeds = 0;
  let takenMeds = 0;
  for (const e of entries) {
    for (const m of e.medications) {
      totalMeds += 1;
      if (m.status === 'taken') takenMeds += 1;
    }
  }
  const medicationAdherencePct =
    totalMeds > 0 ? Math.round((takenMeds / totalMeds) * 100) : null;

  const seasonalDepressionCount = entries.filter(
    (e) => e.mood.seasonalTag === 'seasonal-depression'
  ).length;
  const seasonalHypomaniaCount = entries.filter(
    (e) => e.mood.seasonalTag === 'seasonal-hypomania'
  ).length;
  const shockCount = entries.filter((e) => e.emotionalShock.occurred).length;
  const safetyCount = entries.filter((e) => hasSafetyRisk(e.safety)).length;
  const physicalIssueCount = entries.filter(
    (e) => e.physicalHealth.hasIssues && e.physicalHealth.issues.length > 0
  ).length;

  const triggers: Array<{
    trigger: 'caffeine' | 'refinedSugar' | 'ultraProcessed';
    label: string;
  }> = [
    { trigger: 'caffeine', label: 'Caffeine' },
    { trigger: 'refinedSugar', label: 'Refined Sugar' },
    { trigger: 'ultraProcessed', label: 'Ultra-Processed Food' },
  ];

  const dietCorrelations = triggers.map(({ trigger, label }) => {
    const withTrigger = entries.filter((e) => e.diet[trigger]);
    const withoutTrigger = entries.filter((e) => !e.diet[trigger]);
    return {
      trigger,
      label,
      daysWith: withTrigger.length,
      daysWithout: withoutTrigger.length,
      avgEnergyWith:
        withTrigger.length > 0
          ? roundOne(
              withTrigger.reduce((s, e) => s + e.mood.energy, 0) / withTrigger.length
            )
          : null,
      avgEnergyWithout:
        withoutTrigger.length > 0
          ? roundOne(
              withoutTrigger.reduce((s, e) => s + e.mood.energy, 0) / withoutTrigger.length
            )
          : null,
      avgIntensityWith:
        withTrigger.length > 0
          ? roundOne(
              withTrigger.reduce((s, e) => s + e.mood.intensity, 0) / withTrigger.length
            )
          : null,
      avgIntensityWithout:
        withoutTrigger.length > 0
          ? roundOne(
              withoutTrigger.reduce((s, e) => s + e.mood.intensity, 0) / withoutTrigger.length
            )
          : null,
    };
  });

  const cycleMap = new Map<string, DailyLogEntry[]>();
  for (const e of entries) {
    if (e.cycle.tracked && e.cycle.phase) {
      const list = cycleMap.get(e.cycle.phase) ?? [];
      list.push(e);
      cycleMap.set(e.cycle.phase, list);
    }
  }

  const cyclePhaseSummary = Array.from(cycleMap.entries()).map(([phase, list]) => ({
    phase,
    count: list.length,
    avgMoodIntensity: roundOne(
      list.reduce((s, e) => s + e.mood.intensity, 0) / list.length
    ),
    avgEnergy: roundOne(list.reduce((s, e) => s + e.mood.energy, 0) / list.length),
  }));

  return {
    totalEntries,
    avgMoodIntensity,
    avgEnergy,
    avgSleepHours,
    medicationAdherencePct,
    seasonalDepressionCount,
    seasonalHypomaniaCount,
    shockCount,
    safetyCount,
    physicalIssueCount,
    dietCorrelations,
    cyclePhaseSummary,
  };
}

export interface EntryFilterOptions {
  mood: MoodState | 'all';
  seasonal: SeasonalTag | 'all';
  focus: 'all' | 'shocks' | 'safety' | 'physical' | 'diet_triggers';
  query: string;
}

export function filterEntries(
  entries: DailyLogEntry[],
  filters: EntryFilterOptions
): DailyLogEntry[] {
  const q = filters.query.trim().toLowerCase();
  return getSortedEntriesDesc(entries).filter((entry) => {
    if (filters.mood !== 'all' && entry.mood.state !== filters.mood) {
      return false;
    }
    if (filters.seasonal !== 'all' && entry.mood.seasonalTag !== filters.seasonal) {
      return false;
    }
    if (filters.focus === 'shocks' && !entry.emotionalShock.occurred) {
      return false;
    }
    if (filters.focus === 'safety' && !hasSafetyRisk(entry.safety)) {
      return false;
    }
    if (
      filters.focus === 'physical' &&
      !(entry.physicalHealth.hasIssues && entry.physicalHealth.issues.length > 0)
    ) {
      return false;
    }
    if (
      filters.focus === 'diet_triggers' &&
      !(entry.diet.caffeine || entry.diet.refinedSugar || entry.diet.ultraProcessed)
    ) {
      return false;
    }
    if (q) {
      const haystack = [
        entry.date,
        MOOD_PALETTES[entry.mood.state].label,
        entry.mood.notes,
        entry.emotionalShock.journal,
        entry.emotionalShock.categories.join(' '),
        entry.physicalHealth.issues.join(' '),
        entry.physicalHealth.notes,
        entry.hobbies.activities.join(' '),
        entry.physicalActivity.type,
        entry.safety.context,
        entry.safety.reflection,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function formatClinicianSummary(
  profile: UserProfile,
  entries: DailyLogEntry[]
): string {
  const sorted = getSortedEntriesDesc(entries);
  const insights = computePatternInsights(sorted);
  const lines: string[] = [];

  lines.push('STEADY HORIZON — PERSONAL BP2 TRACKING SUMMARY');
  lines.push(`Generated: ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}`);
  lines.push(
    `Name: ${profile.name || 'Not specified'} | Age: ${profile.age ?? 'Not specified'} | Sex: ${profile.sex}`
  );
  lines.push('');
  lines.push('OVERVIEW METRICS');
  lines.push(`- Total Logged Entries: ${insights.totalEntries}`);
  lines.push(`- Average Mood Intensity (1-10): ${insights.avgMoodIntensity ?? 'N/A'}`);
  lines.push(`- Average Energy (1-10): ${insights.avgEnergy ?? 'N/A'}`);
  lines.push(`- Average Sleep Hours: ${insights.avgSleepHours ?? 'N/A'}`);
  lines.push(`- Medication Adherence: ${insights.medicationAdherencePct !== null ? `${insights.medicationAdherencePct}%` : 'N/A'}`);
  lines.push(`- Seasonal Depression Markers: ${insights.seasonalDepressionCount}`);
  lines.push(`- Seasonal Hypomania Markers: ${insights.seasonalHypomaniaCount}`);
  lines.push(`- Emotional Shocks Logged: ${insights.shockCount}`);
  lines.push(`- Physical Health Episodes: ${insights.physicalIssueCount}`);
  lines.push(`- Safety / Risk Check-Ins: ${insights.safetyCount}`);
  lines.push('');
  lines.push('RECENT ENTRY LOG (MOST RECENT 14)');

  for (const e of sorted.slice(0, 14)) {
    const moodLabel = MOOD_PALETTES[e.mood.state].label;
    const medSummary =
      e.medications.length > 0
        ? e.medications.map((m) => `${m.name} (${m.status})`).join(', ')
        : 'None logged';
    const dietList = [
      e.diet.caffeine ? 'Caffeine' : null,
      e.diet.refinedSugar ? 'Refined Sugar' : null,
      e.diet.ultraProcessed ? 'Ultra-Processed' : null,
    ].filter(Boolean);
    lines.push(
      `[${e.date}] Mood: ${moodLabel} (Intensity ${e.mood.intensity}/10, Energy ${e.mood.energy}/10)${
        e.mood.seasonalTag !== 'none' ? ` [${e.mood.seasonalTag}]` : ''
      }`
    );
    lines.push(
      `  Sleep: ${e.sleep.hoursSlept !== null ? `${e.sleep.hoursSlept}h (${e.sleep.quality || 'unrated'})` : 'Not logged'} | Meds: ${medSummary}`
    );
    if (dietList.length > 0) {
      lines.push(`  Diet Triggers: ${dietList.join(', ')}`);
    }
    if (e.cycle.tracked) {
      lines.push(`  Cycle: Day ${e.cycle.cycleDay ?? '?'} (${e.cycle.phase})`);
    }
    if (e.physicalHealth.hasIssues && e.physicalHealth.issues.length > 0) {
      lines.push(
        `  Physical Health: ${e.physicalHealth.issues.join(', ')} (Severity ${e.physicalHealth.severity}/10)`
      );
    }
    if (e.emotionalShock.occurred) {
      lines.push(
        `  Emotional Shock (Intensity ${e.emotionalShock.intensity}/10): ${e.emotionalShock.journal || 'No journal details'}`
      );
    }
    if (hasSafetyRisk(e.safety)) {
      const flags = [
        e.safety.suicidalThoughts ? 'Suicidal thoughts' : null,
        e.safety.suicidalAttempt ? 'Suicidal attempt' : null,
        e.safety.selfHarmThoughts ? 'Self-harm thoughts' : null,
        e.safety.selfHarmAct ? 'Self-harm act' : null,
      ].filter(Boolean);
      lines.push(`  Safety Risk Noted: ${flags.join(', ')}`);
    }
    if (e.mood.notes) {
      lines.push(`  Notes: ${e.mood.notes}`);
    }
  }

  lines.push('');
  lines.push(
    'Note: Steady Horizon is a personal self-tracking tool and is not a substitute for professional medical care or emergency services.'
  );
  return lines.join('\n');
}
