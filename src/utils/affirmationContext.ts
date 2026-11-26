import type { DailyLogEntry, UserProfile } from '../types/tracker';
import { hasSafetyRisk } from './analytics';
import { getSortedEntriesDesc, MOOD_PALETTES, shouldShowCycleTracking } from './theme';

export interface AffirmationRequestPayload {
  userName: string;
  safetyPrioritized: boolean;
  contextSignals: string[];
  promptSummary: string;
  latestMoodState: string;
}

export function buildAffirmationPromptPayload(
  profile: UserProfile,
  entries: DailyLogEntry[]
): AffirmationRequestPayload {
  const sorted = getSortedEntriesDesc(entries);
  const latest = sorted[0] ?? null;
  const recentWindow = sorted.slice(0, 7);

  const recentSafetyRisk = recentWindow.some((e) => hasSafetyRisk(e.safety));
  const recentHighShock = recentWindow.some(
    (e) => e.emotionalShock.occurred && e.emotionalShock.intensity >= 7
  );
  const safetyPrioritized = Boolean(
    recentSafetyRisk ||
      recentHighShock ||
      (latest &&
        (latest.mood.state === 'depressive' && latest.mood.intensity >= 8))
  );

  const signals: string[] = [];

  if (!latest) {
    return {
      userName: profile.name.trim(),
      safetyPrioritized: false,
      contextSignals: ['Beginning their tracking journey today'],
      latestMoodState: 'neutral',
      promptSummary: `User Name: ${profile.name.trim() || 'Friend'}. No daily logs recorded yet. They are opening Steady Horizon to start observing their Bipolar Disorder Type 2 patterns gently without judgment.`,
    };
  }

  const moodInfo = MOOD_PALETTES[latest.mood.state];
  signals.push(`Mood: ${moodInfo.label} (${latest.mood.intensity}/10 intensity, ${latest.mood.energy}/10 energy)`);

  if (latest.mood.seasonalTag === 'seasonal-depression') {
    signals.push(`Seasonal Depression pattern (${latest.mood.seasonContext})`);
  } else if (latest.mood.seasonalTag === 'seasonal-hypomania') {
    signals.push(`Seasonal Hypomania pattern (${latest.mood.seasonContext})`);
  }

  if (latest.sleep.hoursSlept !== null) {
    signals.push(`Sleep: ${latest.sleep.hoursSlept}h (${latest.sleep.quality || 'logged'})`);
  }

  if (latest.medications.length > 0) {
    const takenCount = latest.medications.filter((m) => m.status === 'taken').length;
    const missedCount = latest.medications.filter((m) => m.status === 'missed').length;
    if (missedCount > 0) {
      signals.push(`Medication: ${takenCount}/${latest.medications.length} taken (missed dose noted)`);
    } else {
      signals.push(`Medication: consistent (${takenCount}/${latest.medications.length} taken)`);
    }
  }

  if (latest.physicalActivity.performed) {
    signals.push(
      `Movement: ${latest.physicalActivity.type} (${latest.physicalActivity.durationMinutes} min, felt ${latest.physicalActivity.postImpact})`
    );
  }

  const dietItems = [
    latest.diet.caffeine ? 'caffeine' : null,
    latest.diet.refinedSugar ? 'refined sugar' : null,
    latest.diet.ultraProcessed ? 'ultra-processed food' : null,
  ].filter(Boolean);
  if (dietItems.length > 0) {
    signals.push(`Dietary boundaries crossed today: ${dietItems.join(', ')}`);
  } else {
    signals.push('Dietary boundaries respected today');
  }

  if (shouldShowCycleTracking(profile) && latest.cycle.tracked) {
    signals.push(
      `Cycle: ${latest.cycle.phase} phase${latest.cycle.cycleDay ? ` (Day ${latest.cycle.cycleDay})` : ''}`
    );
  }

  if (latest.hobbies.engaged && latest.hobbies.activities.length > 0) {
    signals.push(
      `Creative outlet: ${latest.hobbies.activities.join(', ')} (${latest.hobbies.emotionalImpact})`
    );
  }

  if (latest.physicalHealth.hasIssues && latest.physicalHealth.issues.length > 0) {
    signals.push(
      `Physical health: ${latest.physicalHealth.issues.join(', ')} (severity ${latest.physicalHealth.severity}/10)`
    );
  }

  if (latest.emotionalShock.occurred) {
    signals.push(
      `Emotional shock (${latest.emotionalShock.intensity}/10): ${
        latest.emotionalShock.categories.join(', ') || 'significant event'
      }`
    );
  }

  if (hasSafetyRisk(latest.safety) || recentSafetyRisk) {
    signals.push('Safety sensitivity: recent or current suicidal or self-harm distress logged');
  }

  const summaryParts = [
    `User Name: ${profile.name.trim() || 'Not provided (speak warmly without a name)'}`,
    `Latest Entry Date: ${latest.date}`,
    `Current Mood: ${moodInfo.label} (Intensity ${latest.mood.intensity}/10, Energy ${latest.mood.energy}/10)`,
    latest.mood.seasonalTag !== 'none'
      ? `Seasonal Tendency: ${latest.mood.seasonalTag} in ${latest.mood.seasonContext}`
      : null,
    latest.mood.notes ? `Mood Notes: "${latest.mood.notes.slice(0, 240)}"` : null,
    latest.sleep.hoursSlept !== null
      ? `Sleep: ${latest.sleep.hoursSlept} hours (${latest.sleep.quality || 'unspecified quality'}, routine consistent: ${latest.sleep.routineConsistent})`
      : null,
    latest.medications.length > 0
      ? `Medications today: ${latest.medications.map((m) => `${m.name}: ${m.status}`).join('; ')}`
      : null,
    latest.physicalActivity.performed
      ? `Physical Activity: ${latest.physicalActivity.type} for ${latest.physicalActivity.durationMinutes}m (${latest.physicalActivity.intensity}), post-impact: ${latest.physicalActivity.postImpact}`
      : 'Physical Activity: Rest day / none logged',
    `Diet Triggers Today: caffeine=${latest.diet.caffeine}, refined_sugar=${latest.diet.refinedSugar}, ultra_processed=${latest.diet.ultraProcessed}`,
    shouldShowCycleTracking(profile) && latest.cycle.tracked
      ? `Menstrual Cycle: Day ${latest.cycle.cycleDay ?? 'unknown'}, Phase: ${latest.cycle.phase}, Symptoms: ${latest.cycle.symptoms.join(', ') || 'none'}`
      : null,
    latest.hobbies.engaged
      ? `Hobbies: ${latest.hobbies.activities.join(', ')} (${latest.hobbies.emotionalImpact})`
      : null,
    latest.physicalHealth.hasIssues
      ? `Physical Health Issues: ${latest.physicalHealth.issues.join(', ')} (Severity ${latest.physicalHealth.severity}/10)`
      : null,
    latest.emotionalShock.occurred
      ? `Emotional Shock Logged: Intensity ${latest.emotionalShock.intensity}/10, Categories: ${latest.emotionalShock.categories.join(', ') || 'unspecified'}, Journal excerpt: "${latest.emotionalShock.journal.slice(0, 280)}"`
      : null,
    recentHighShock && !latest.emotionalShock.occurred
      ? 'Recent 7-day context includes a high-intensity emotional shock.'
      : null,
    recentSafetyRisk
      ? 'CRITICAL SAFETY CONTEXT: Recent or current entry indicates suicidal thoughts/attempts or self-harm thoughts/acts. Prioritize gentle safety, physical grounding, reaching out to a trusted person or support line, and taking life one small moment at a time. Never dismiss pain, never sound overly cheery, and never issue medical commands.'
      : null,
  ].filter(Boolean);

  return {
    userName: profile.name.trim(),
    safetyPrioritized,
    contextSignals: signals,
    latestMoodState: latest.mood.state,
    promptSummary: summaryParts.join('\n'),
  };
}
