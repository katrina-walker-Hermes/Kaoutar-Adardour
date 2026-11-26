import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePatternInsights,
  evaluateSupportBanner,
  filterEntries,
  formatClinicianSummary,
  hasSafetyRisk,
} from './analytics';
import { buildAffirmationPromptPayload } from './affirmationContext';
import { createDefaultProfile, createSampleEntries } from './sampleData';
import { resolveActiveMoodTheme, shouldShowCycleTracking } from './theme';

test('cycle tracking visibility adapts dynamically to sex and manual overrides', () => {
  const base = createDefaultProfile();

  assert.equal(shouldShowCycleTracking({ ...base, sex: 'female' }), true);
  assert.equal(shouldShowCycleTracking({ ...base, sex: 'intersex_other' }), true);
  assert.equal(shouldShowCycleTracking({ ...base, sex: 'male' }), false);
  assert.equal(shouldShowCycleTracking({ ...base, sex: 'prefer_not_to_say' }), false);

  assert.equal(
    shouldShowCycleTracking({
      ...base,
      sex: 'male',
      showCycleTrackingOverride: 'show',
    }),
    true
  );
  assert.equal(
    shouldShowCycleTracking({
      ...base,
      sex: 'female',
      showCycleTrackingOverride: 'hide',
    }),
    false
  );
});

test('dynamic mood theme follows latest entry or respects locked_neutral / preview', () => {
  const profile = createDefaultProfile();
  const samples = createSampleEntries();

  // Most recent sample entry (daysAgo: 1) has mood 'neutral'; let's test changing the latest entry to hypomanic
  const modified = samples.map((entry, idx) =>
    idx === samples.length - 1
      ? { ...entry, mood: { ...entry.mood, state: 'hypomanic' as const } }
      : entry
  );

  assert.equal(resolveActiveMoodTheme(profile, modified), 'hypomanic');
  assert.equal(
    resolveActiveMoodTheme({ ...profile, themeMode: 'locked_neutral' }, modified),
    'neutral'
  );
  assert.equal(
    resolveActiveMoodTheme(
      { ...profile, themeMode: 'preview', previewMood: 'depressive' },
      modified
    ),
    'depressive'
  );
  assert.equal(resolveActiveMoodTheme(profile, []), 'neutral');
});

test('safety risk detection and support banner trigger accurately', () => {
  const samples = createSampleEntries();
  const noRisk = evaluateSupportBanner(samples, null, null, Date.now());
  assert.equal(noRisk.show, false);

  const activeSafety = evaluateSupportBanner(samples, {
    suicidalThoughts: true,
    suicidalAttempt: false,
    selfHarmThoughts: false,
    selfHarmAct: false,
    intensity: 6,
    context: 'Overwhelmed tonight',
    reflection: '',
  });
  assert.equal(activeSafety.show, true);
  assert.equal(activeSafety.reason, 'safety_active');

  const highShock = evaluateSupportBanner(samples, null, {
    occurred: true,
    intensity: 8,
  });
  assert.equal(highShock.show, true);
  assert.equal(highShock.reason, 'shock_high');

  assert.equal(
    hasSafetyRisk({
      suicidalThoughts: false,
      suicidalAttempt: false,
      selfHarmThoughts: false,
      selfHarmAct: true,
      intensity: 5,
      context: '',
      reflection: '',
    }),
    true
  );
});

test('pattern insights compute adherence, diet correlations, and seasonal markers', () => {
  const samples = createSampleEntries();
  const insights = computePatternInsights(samples);

  assert.equal(insights.totalEntries, 7);
  assert.equal(insights.medicationAdherencePct, 100);
  assert.equal(insights.seasonalDepressionCount, 2);
  assert.equal(insights.seasonalHypomaniaCount, 1);
  assert.equal(insights.shockCount, 1);
  assert.equal(insights.physicalIssueCount, 4);

  const caffeine = insights.dietCorrelations.find((d) => d.trigger === 'caffeine');
  assert.ok(caffeine);
  assert.equal(caffeine.daysWith, 3);
  assert.equal(caffeine.daysWithout, 4);
  assert.ok((caffeine.avgEnergyWith ?? 0) > (caffeine.avgEnergyWithout ?? 0));
});

test('entry filtering and clinician summary generation work deterministically', () => {
  const samples = createSampleEntries();
  const shockOnly = filterEntries(samples, {
    mood: 'all',
    seasonal: 'all',
    focus: 'shocks',
    query: '',
  });
  assert.equal(shockOnly.length, 1);
  assert.equal(shockOnly[0].mood.state, 'irritable');

  const summary = formatClinicianSummary(
    { ...createDefaultProfile(), name: 'Maya', age: 29, sex: 'female' },
    samples
  );
  assert.match(summary, /STEADY HORIZON/);
  assert.match(summary, /Maya/);
  assert.match(summary, /Medication Adherence: 100%/);
});

test('affirmation prompt payload prioritizes safety when recent risk or severe shock exists', () => {
  const profile = { ...createDefaultProfile(), name: 'Maya', sex: 'female' as const };
  const samples = createSampleEntries();
  const withSafety = [
    ...samples,
    {
      ...samples[samples.length - 1],
      id: 'safety-entry',
      date: new Date().toISOString().slice(0, 10),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      safety: {
        suicidalThoughts: false,
        suicidalAttempt: false,
        selfHarmThoughts: true,
        selfHarmAct: false,
        intensity: 6,
        context: 'Rough evening',
        reflection: '',
      },
    },
  ];

  const payload = buildAffirmationPromptPayload(profile, withSafety);
  assert.equal(payload.userName, 'Maya');
  assert.equal(payload.safetyPrioritized, true);
  assert.match(payload.promptSummary, /CRITICAL SAFETY CONTEXT/);
});
