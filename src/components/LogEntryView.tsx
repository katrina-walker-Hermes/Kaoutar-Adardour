import { Plus } from 'lucide-react';
import { useState } from 'react';
import type {
  CrisisContact,
  CycleFlow,
  CyclePhase,
  DailyLogEntry,
  MedicationItem,
  MedicationLog,
  MedicationStatus,
  MoodState,
  SeasonalTag,
  SeasonContext,
  UserProfile,
} from '../types/tracker';
import { evaluateSupportBanner } from '../utils/analytics';
import { inferCurrentSeason, MOOD_PALETTES, shouldShowCycleTracking } from '../utils/theme';
import { SupportGroundingBanner } from './SupportGroundingBanner';

interface LogEntryViewProps {
  profile: UserProfile;
  medications: MedicationItem[];
  crisisContacts: CrisisContact[];
  entries: DailyLogEntry[];
  editingEntry?: DailyLogEntry | null;
  onSaveEntry: (entry: DailyLogEntry) => void;
  onAddMedication: (med: Omit<MedicationItem, 'id'>) => MedicationItem;
  onCancelEdit?: () => void;
  onManageContacts: () => void;
}

const MOOD_STATES: MoodState[] = [
  'depressive',
  'low',
  'neutral',
  'irritable',
  'hypomanic',
  'mixed',
];

const ACTIVITY_OPTIONS = [
  'Walking',
  'Strength / Gym Workout',
  'Gentle Stretching / Yoga',
  'Running / Cardio',
  'Cycling / Swimming',
  'Rest Day',
];

const HOBBY_OPTIONS = [
  'Painting',
  'Sketching',
  'Playing Music',
  'Writing / Journaling',
  'Reading',
  'Gardening',
  'Cooking / Baking',
];

const SHOCK_CATEGORIES = [
  'Interpersonal Conflict',
  'Work / Academic Shock',
  'Financial / Housing Stress',
  'Loss / Grief',
  'Health News',
  'Sensory / Travel Overload',
];

const PHYSICAL_ISSUE_OPTIONS = [
  'Cold / Flu',
  'Injury / Pain',
  'Menstrual cramps',
  'IBS',
  'Gastro-enteritis',
  'Headache / Migraine',
  'Fatigue',
];

const CYCLE_SYMPTOM_OPTIONS = ['Cramps', 'Breast tenderness', 'Bloating', 'Headache', 'Mood sensitivity', 'Fatigue'];

export function LogEntryView({
  profile,
  medications,
  crisisContacts,
  entries,
  editingEntry,
  onSaveEntry,
  onAddMedication,
  onCancelEdit,
  onManageContacts,
}: LogEntryViewProps) {
  const todayStr = new Date().toISOString().slice(0, 10);
  const showCycle = shouldShowCycleTracking(profile);

  const [date, setDate] = useState(editingEntry?.date ?? todayStr);

  // 1. Mood & Seasonal
  const [moodState, setMoodState] = useState<MoodState>(editingEntry?.mood.state ?? 'neutral');
  const [moodIntensity, setMoodIntensity] = useState(editingEntry?.mood.intensity ?? 5);
  const [energy, setEnergy] = useState(editingEntry?.mood.energy ?? 5);
  const [seasonalTag, setSeasonalTag] = useState<SeasonalTag>(
    editingEntry?.mood.seasonalTag ?? 'none'
  );
  const [seasonContext, setSeasonContext] = useState<SeasonContext>(
    editingEntry?.mood.seasonContext ?? inferCurrentSeason(todayStr)
  );
  const [daylightHoursNote, setDaylightHoursNote] = useState(
    editingEntry?.mood.daylightHoursNote ?? ''
  );
  const [moodNotes, setMoodNotes] = useState(editingEntry?.mood.notes ?? '');

  // 2. Sleep
  const [hoursSlept, setHoursSlept] = useState(
    editingEntry?.sleep.hoursSlept !== null && editingEntry?.sleep.hoursSlept !== undefined
      ? String(editingEntry.sleep.hoursSlept)
      : '7.5'
  );
  const [sleepQuality, setSleepQuality] = useState<DailyLogEntry['sleep']['quality']>(
    editingEntry?.sleep.quality ?? 'fair'
  );
  const [bedtime, setBedtime] = useState(editingEntry?.sleep.bedtime ?? '23:00');
  const [wakeTime, setWakeTime] = useState(editingEntry?.sleep.wakeTime ?? '07:00');
  const [routineConsistent, setRoutineConsistent] = useState(
    editingEntry?.sleep.routineConsistent ?? true
  );

  // 3. Medications
  const initialMedLogs: MedicationLog[] =
    editingEntry?.medications && editingEntry.medications.length > 0
      ? editingEntry.medications
      : medications
          .filter((m) => m.active)
          .map((m) => ({
            medicationId: m.id,
            name: m.name,
            dosage: m.dosage,
            status: 'taken' as MedicationStatus,
            takenTime: m.scheduledTime,
            sideEffects: '',
          }));
  const [medLogs, setMedLogs] = useState<MedicationLog[]>(initialMedLogs);
  const [newMedName, setNewMedName] = useState('');
  const [newMedDosage, setNewMedDosage] = useState('');
  const [newMedTime, setNewMedTime] = useState('08:30');

  // 4. Physical Activity
  const [activityPerformed, setActivityPerformed] = useState(
    editingEntry?.physicalActivity.performed ?? false
  );
  const [activityType, setActivityType] = useState(
    editingEntry?.physicalActivity.type ?? 'Walking'
  );
  const [customActivity, setCustomActivity] = useState('');
  const [activityDuration, setActivityDuration] = useState(
    editingEntry?.physicalActivity.durationMinutes ?? 25
  );
  const [activityIntensity, setActivityIntensity] = useState<
    DailyLogEntry['physicalActivity']['intensity']
  >(editingEntry?.physicalActivity.intensity ?? 'moderate');
  const [activityImpact, setActivityImpact] = useState<
    DailyLogEntry['physicalActivity']['postImpact']
  >(editingEntry?.physicalActivity.postImpact ?? 'better');
  const [activityNotes, setActivityNotes] = useState(
    editingEntry?.physicalActivity.notes ?? ''
  );

  // 5. Diet Restrictions & Triggers
  const [caffeine, setCaffeine] = useState(editingEntry?.diet.caffeine ?? false);
  const [caffeineNote, setCaffeineNote] = useState(editingEntry?.diet.caffeineNote ?? '');
  const [refinedSugar, setRefinedSugar] = useState(editingEntry?.diet.refinedSugar ?? false);
  const [refinedSugarNote, setRefinedSugarNote] = useState(
    editingEntry?.diet.refinedSugarNote ?? ''
  );
  const [ultraProcessed, setUltraProcessed] = useState(
    editingEntry?.diet.ultraProcessed ?? false
  );
  const [ultraProcessedNote, setUltraProcessedNote] = useState(
    editingEntry?.diet.ultraProcessedNote ?? ''
  );

  // 6. Menstrual Cycle
  const [cycleTracked, setCycleTracked] = useState(
    editingEntry?.cycle.tracked ?? showCycle
  );
  const [cycleDay, setCycleDay] = useState(
    editingEntry?.cycle.cycleDay !== null && editingEntry?.cycle.cycleDay !== undefined
      ? String(editingEntry.cycle.cycleDay)
      : ''
  );
  const [cyclePhase, setCyclePhase] = useState<CyclePhase>(
    editingEntry?.cycle.phase ?? 'follicular'
  );
  const [cycleFlow, setCycleFlow] = useState<CycleFlow>(editingEntry?.cycle.flow ?? 'none');
  const [cycleSymptoms, setCycleSymptoms] = useState<string[]>(
    editingEntry?.cycle.symptoms ?? []
  );
  const [cycleNotes, setCycleNotes] = useState(editingEntry?.cycle.notes ?? '');

  // 7. Hobbies & Creative Outlets
  const [hobbyEngaged, setHobbyEngaged] = useState(editingEntry?.hobbies.engaged ?? false);
  const [hobbyList, setHobbyList] = useState<string[]>(editingEntry?.hobbies.activities ?? []);
  const [customHobby, setCustomHobby] = useState('');
  const [hobbyDuration, setHobbyDuration] = useState(
    editingEntry?.hobbies.durationMinutes ?? 30
  );
  const [hobbyImpact, setHobbyImpact] = useState<DailyLogEntry['hobbies']['emotionalImpact']>(
    editingEntry?.hobbies.emotionalImpact ?? 'grounding'
  );
  const [hobbyNotes, setHobbyNotes] = useState(editingEntry?.hobbies.notes ?? '');

  // 8. Emotional Shocks & Significant Incidents
  const [shockOccurred, setShockOccurred] = useState(
    editingEntry?.emotionalShock.occurred ?? false
  );
  const [shockIntensity, setShockIntensity] = useState(
    editingEntry?.emotionalShock.intensity ?? 5
  );
  const [shockCategories, setShockCategories] = useState<string[]>(
    editingEntry?.emotionalShock.categories ?? []
  );
  const [shockOccurredAt, setShockOccurredAt] = useState(
    editingEntry?.emotionalShock.occurredAt ?? `${todayStr}T14:00`
  );
  const [shockJournal, setShockJournal] = useState(editingEntry?.emotionalShock.journal ?? '');

  // 9. Physical Health Issues
  const [hasPhysicalIssues, setHasPhysicalIssues] = useState(
    editingEntry?.physicalHealth.hasIssues ?? false
  );
  const [physicalIssues, setPhysicalIssues] = useState<string[]>(
    editingEntry?.physicalHealth.issues ?? []
  );
  const [customPhysicalIssue, setCustomPhysicalIssue] = useState('');
  const [physicalSeverity, setPhysicalSeverity] = useState(
    editingEntry?.physicalHealth.severity ?? 4
  );
  const [physicalNotes, setPhysicalNotes] = useState(editingEntry?.physicalHealth.notes ?? '');

  // 10. Safety & Risk Tracking
  const [suicidalThoughts, setSuicidalThoughts] = useState(
    editingEntry?.safety.suicidalThoughts ?? false
  );
  const [suicidalAttempt, setSuicidalAttempt] = useState(
    editingEntry?.safety.suicidalAttempt ?? false
  );
  const [selfHarmThoughts, setSelfHarmThoughts] = useState(
    editingEntry?.safety.selfHarmThoughts ?? false
  );
  const [selfHarmAct, setSelfHarmAct] = useState(editingEntry?.safety.selfHarmAct ?? false);
  const [safetyIntensity, setSafetyIntensity] = useState(editingEntry?.safety.intensity ?? 4);
  const [safetyContext, setSafetyContext] = useState(editingEntry?.safety.context ?? '');
  const [safetyReflection, setSafetyReflection] = useState(editingEntry?.safety.reflection ?? '');

  const draftSafety = {
    suicidalThoughts,
    suicidalAttempt,
    selfHarmThoughts,
    selfHarmAct,
    intensity: safetyIntensity,
    context: safetyContext,
    reflection: safetyReflection,
  };

  const priorSupportStatus = evaluateSupportBanner(entries, null, null);
  const draftSafetyActive =
    suicidalThoughts || suicidalAttempt || selfHarmThoughts || selfHarmAct;
  const draftHighShockActive = shockOccurred && shockIntensity >= 7;

  const toggleArrayItem = (arr: string[], value: string, setter: (next: string[]) => void) => {
    setter(arr.includes(value) ? arr.filter((i) => i !== value) : [...arr, value]);
  };

  const handleQuickAddMedication = () => {
    if (!newMedName.trim()) return;
    const created = onAddMedication({
      name: newMedName.trim(),
      dosage: newMedDosage.trim() || 'Prescribed dose',
      scheduledTime: newMedTime || '08:30',
      active: true,
    });
    setMedLogs((prev) => [
      ...prev,
      {
        medicationId: created.id,
        name: created.name,
        dosage: created.dosage,
        status: 'taken',
        takenTime: created.scheduledTime,
        sideEffects: '',
      },
    ]);
    setNewMedName('');
    setNewMedDosage('');
  };

  const handleAddCustomHobby = () => {
    if (!customHobby.trim()) return;
    setHobbyEngaged(true);
    if (!hobbyList.includes(customHobby.trim())) {
      setHobbyList((prev) => [...prev, customHobby.trim()]);
    }
    setCustomHobby('');
  };

  const handleAddCustomPhysicalIssue = () => {
    if (!customPhysicalIssue.trim()) return;
    setHasPhysicalIssues(true);
    if (!physicalIssues.includes(customPhysicalIssue.trim())) {
      setPhysicalIssues((prev) => [...prev, customPhysicalIssue.trim()]);
    }
    setCustomPhysicalIssue('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nowIso = new Date().toISOString();
    const parsedSleep = hoursSlept.trim() === '' ? null : Number(hoursSlept);
    const parsedCycleDay = cycleDay.trim() === '' ? null : Number(cycleDay);

    const entry: DailyLogEntry = {
      id: editingEntry?.id ?? `entry-${Date.now()}`,
      date,
      createdAt: editingEntry?.createdAt ?? nowIso,
      updatedAt: nowIso,
      isQuickLog: false,
      mood: {
        state: moodState,
        intensity: moodIntensity,
        energy,
        seasonalTag,
        seasonContext,
        daylightHoursNote: daylightHoursNote.trim(),
        notes: moodNotes.trim(),
      },
      sleep: {
        hoursSlept: parsedSleep !== null && !Number.isNaN(parsedSleep) ? parsedSleep : null,
        quality: sleepQuality,
        bedtime,
        wakeTime,
        routineConsistent,
      },
      medications: medLogs,
      physicalActivity: {
        performed: activityPerformed,
        type: customActivity.trim() || activityType,
        durationMinutes: activityPerformed ? activityDuration : 0,
        intensity: activityIntensity,
        postImpact: activityImpact,
        notes: activityNotes.trim(),
      },
      diet: {
        caffeine,
        caffeineNote: caffeine ? caffeineNote.trim() : '',
        refinedSugar,
        refinedSugarNote: refinedSugar ? refinedSugarNote.trim() : '',
        ultraProcessed,
        ultraProcessedNote: ultraProcessed ? ultraProcessedNote.trim() : '',
      },
      cycle: {
        tracked: showCycle && cycleTracked,
        cycleDay:
          showCycle && cycleTracked && parsedCycleDay !== null && !Number.isNaN(parsedCycleDay)
            ? parsedCycleDay
            : null,
        phase: cyclePhase,
        flow: cycleFlow,
        symptoms: cycleSymptoms,
        notes: cycleNotes.trim(),
      },
      hobbies: {
        engaged: hobbyEngaged && hobbyList.length > 0,
        activities: hobbyEngaged ? hobbyList : [],
        durationMinutes: hobbyEngaged ? hobbyDuration : 0,
        emotionalImpact: hobbyImpact,
        notes: hobbyNotes.trim(),
      },
      emotionalShock: {
        occurred: shockOccurred,
        intensity: shockOccurred ? shockIntensity : 1,
        categories: shockOccurred ? shockCategories : [],
        occurredAt: shockOccurred ? shockOccurredAt : '',
        journal: shockOccurred ? shockJournal.trim() : '',
      },
      physicalHealth: {
        hasIssues: hasPhysicalIssues && physicalIssues.length > 0,
        issues: hasPhysicalIssues ? physicalIssues : [],
        severity: hasPhysicalIssues ? physicalSeverity : 1,
        notes: hasPhysicalIssues ? physicalNotes.trim() : '',
      },
      safety: draftSafety,
    };

    onSaveEntry(entry);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[var(--text-muted)]">Comprehensive BP2 Daily Check-In</p>
          <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            {editingEntry ? 'Edit Logged Entry' : 'Log Entry'}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Fill in whatever feels relevant today—every section is optional except honoring how
            you feel right now.
          </p>
        </div>

        <label className="block shrink-0">
          <span className="block text-xs font-medium text-[var(--text-muted)]">Entry Date</span>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-sm text-[var(--text-primary)] min-h-[40px]"
          />
        </label>
      </div>

      {priorSupportStatus.show && !draftSafetyActive && (
        <SupportGroundingBanner
          reasonText={priorSupportStatus.details}
          contacts={crisisContacts}
          onManageContacts={onManageContacts}
        />
      )}

      {/* 1. Mood & Seasonal Episode Nuances */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-5">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            01. Mood &amp; Episode Nuances
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Saving this mood gently adapts Steady Horizon’s theme palette unless locked in settings.
          </p>
        </div>

        <div>
          <span className="block text-xs font-medium text-[var(--text-primary)]">Mood State</span>
          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {MOOD_STATES.map((state) => {
              const info = MOOD_PALETTES[state];
              const active = moodState === state;
              return (
                <button
                  key={state}
                  type="button"
                  onClick={() => setMoodState(state)}
                  className={`rounded-lg border p-3 text-left transition-colors min-h-[44px] ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  <div className="text-sm font-semibold">{info.label}</div>
                  <div className="mt-0.5 text-xs opacity-80">{info.description}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <label className="block">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
              <span>Mood Intensity</span>
              <span className="font-mono-tabular text-[var(--accent-ink)]">{moodIntensity}/10</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={moodIntensity}
              onChange={(e) => setMoodIntensity(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>

          <label className="block">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
              <span>Energy Level</span>
              <span className="font-mono-tabular text-[var(--accent-ink)]">{energy}/10</span>
            </div>
            <input
              type="range"
              min={1}
              max={10}
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              className="mt-2 w-full accent-[var(--accent)]"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">
              Seasonal Pattern Indicator
            </span>
            <select
              value={seasonalTag}
              onChange={(e) => setSeasonalTag(e.target.value as SeasonalTag)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] min-h-[42px]"
            >
              <option value="none">No seasonal shift noticed</option>
              <option value="seasonal-depression">Seasonal Depression</option>
              <option value="seasonal-hypomania">Seasonal Hypomania</option>
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">
              Current Season
            </span>
            <select
              value={seasonContext}
              onChange={(e) => setSeasonContext(e.target.value as SeasonContext)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] min-h-[42px]"
            >
              <option value="spring">Spring</option>
              <option value="summer">Summer</option>
              <option value="autumn">Autumn</option>
              <option value="winter">Winter</option>
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">
              Daylight / Weather Note
            </span>
            <input
              type="text"
              value={daylightHoursNote}
              onChange={(e) => setDaylightHoursNote(e.target.value)}
              placeholder="e.g., Overcast, short daylight"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] min-h-[42px]"
            />
          </label>
        </div>

        <label className="block">
          <span className="block text-xs font-medium text-[var(--text-primary)]">
            Mood &amp; Thought Notes
          </span>
          <textarea
            rows={2}
            value={moodNotes}
            onChange={(e) => setMoodNotes(e.target.value)}
            placeholder="Describe pace of thoughts, irritability, heaviness, or small moments of steadiness..."
            className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </label>
      </section>

      {/* 2. Sleep & Routine Check-In */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            02. Sleep &amp; Circadian Routine
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">
              Hours Slept
            </span>
            <input
              type="number"
              step="0.5"
              min={0}
              max={24}
              value={hoursSlept}
              onChange={(e) => setHoursSlept(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-sm min-h-[42px]"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">
              Sleep Quality
            </span>
            <select
              value={sleepQuality}
              onChange={(e) =>
                setSleepQuality(e.target.value as DailyLogEntry['sleep']['quality'])
              }
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm min-h-[42px]"
            >
              <option value="restorative">Restorative</option>
              <option value="fair">Fair</option>
              <option value="fragmented">Fragmented</option>
              <option value="poor">Poor / Restless</option>
            </select>
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">Bedtime</span>
            <input
              type="time"
              value={bedtime}
              onChange={(e) => setBedtime(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-sm min-h-[42px]"
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">Wake Time</span>
            <input
              type="time"
              value={wakeTime}
              onChange={(e) => setWakeTime(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono-tabular text-sm min-h-[42px]"
            />
          </label>
        </div>

        <label className="flex items-center gap-2.5 text-sm text-[var(--text-primary)] cursor-pointer">
          <input
            type="checkbox"
            checked={routineConsistent}
            onChange={(e) => setRoutineConsistent(e.target.checked)}
            className="h-4 w-4 accent-[var(--accent)]"
          />
          <span>Bedtime &amp; wake rhythm stayed within my usual window</span>
        </label>
      </section>

      {/* 3. Medication Tracker */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            03. Medication Tracker
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Track adherence and side effects calmly without self-criticism.
          </p>
        </div>

        {medLogs.length > 0 ? (
          <div className="divide-y divide-[var(--border-subtle)]">
            {medLogs.map((med, idx) => (
              <div
                key={`${med.medicationId}-${idx}`}
                className="py-3 first:pt-0 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center"
              >
                <div className="lg:col-span-4">
                  <div className="text-sm font-semibold text-[var(--text-primary)]">{med.name}</div>
                  <div className="text-xs text-[var(--text-muted)] font-mono-tabular">
                    {med.dosage}
                  </div>
                </div>

                <div className="lg:col-span-4 flex items-center gap-1.5">
                  {(['taken', 'delayed', 'missed'] as MedicationStatus[]).map((statusOpt) => (
                    <button
                      key={statusOpt}
                      type="button"
                      onClick={() =>
                        setMedLogs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, status: statusOpt } : item
                          )
                        )
                      }
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium capitalize min-h-[38px] transition-colors ${
                        med.status === statusOpt
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      {statusOpt}
                    </button>
                  ))}
                </div>

                <div className="lg:col-span-4">
                  <input
                    type="text"
                    value={med.sideEffects}
                    onChange={(e) =>
                      setMedLogs((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, sideEffects: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Side effects or timing notes..."
                    aria-label={`Side effects for ${med.name}`}
                    className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs text-[var(--text-primary)] min-h-[38px]"
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">
            No prescribed medications added yet. Add one below or manage your full list in Profile
            &amp; Support.
          </p>
        )}

        <div className="flex flex-wrap items-end gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
          <label className="block flex-1 min-w-[160px]">
            <span className="block text-xs text-[var(--text-muted)]">Add Medication</span>
            <input
              type="text"
              value={newMedName}
              onChange={(e) => setNewMedName(e.target.value)}
              placeholder="Medication name"
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[38px]"
            />
          </label>
          <label className="block w-32">
            <span className="block text-xs text-[var(--text-muted)]">Dosage</span>
            <input
              type="text"
              value={newMedDosage}
              onChange={(e) => setNewMedDosage(e.target.value)}
              placeholder="e.g., 100 mg"
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[38px]"
            />
          </label>
          <label className="block w-28">
            <span className="block text-xs text-[var(--text-muted)]">Time</span>
            <input
              type="time"
              value={newMedTime}
              onChange={(e) => setNewMedTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular text-xs min-h-[38px]"
            />
          </label>
          <button
            type="button"
            onClick={handleQuickAddMedication}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] min-h-[38px]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Med</span>
          </button>
        </div>
      </section>

      {/* 4. Physical Activity & 5. Diet Restrictions & Triggers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              04. Physical Activity
            </h2>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={activityPerformed}
                onChange={(e) => setActivityPerformed(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Moved today</span>
            </label>
          </div>

          {activityPerformed ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="block text-xs text-[var(--text-muted)]">Movement Type</span>
                  <select
                    value={activityType}
                    onChange={(e) => setActivityType(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs min-h-[40px]"
                  >
                    {ACTIVITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs text-[var(--text-muted)]">Or Custom</span>
                  <input
                    type="text"
                    value={customActivity}
                    onChange={(e) => setCustomActivity(e.target.value)}
                    placeholder="e.g., Swimming"
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[40px]"
                  />
                </label>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="block text-xs text-[var(--text-muted)]">Minutes</span>
                  <input
                    type="number"
                    min={0}
                    max={480}
                    value={activityDuration}
                    onChange={(e) => setActivityDuration(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular text-xs min-h-[40px]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs text-[var(--text-muted)]">Intensity</span>
                  <select
                    value={activityIntensity}
                    onChange={(e) =>
                      setActivityIntensity(
                        e.target.value as DailyLogEntry['physicalActivity']['intensity']
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs min-h-[40px]"
                  >
                    <option value="gentle">Gentle</option>
                    <option value="moderate">Moderate</option>
                    <option value="vigorous">Vigorous</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs text-[var(--text-muted)]">Post Impact</span>
                  <select
                    value={activityImpact}
                    onChange={(e) =>
                      setActivityImpact(
                        e.target.value as DailyLogEntry['physicalActivity']['postImpact']
                      )
                    }
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs min-h-[40px]"
                  >
                    <option value="better">Steadier / Better</option>
                    <option value="unchanged">Unchanged</option>
                    <option value="drained">Drained</option>
                    <option value="overstimulated">Overstimulated</option>
                  </select>
                </label>
              </div>

              <input
                type="text"
                value={activityNotes}
                onChange={(e) => setActivityNotes(e.target.value)}
                placeholder="How did your body respond afterward?"
                aria-label="Physical activity notes"
                className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[38px]"
              />
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              Rest days are valid and often protective. Check “Moved today” if you walked,
              stretched, or exercised.
            </p>
          )}
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              05. Diet Restrictions &amp; Triggers
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Gentle awareness of boundaries—never guilt—to spot energy or sleep ripples.
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={caffeine}
                    onChange={(e) => setCaffeine(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Caffeine consumed</span>
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {caffeine ? 'Yes' : 'Within boundary'}
                </span>
              </label>
              {caffeine && (
                <input
                  type="text"
                  value={caffeineNote}
                  onChange={(e) => setCaffeineNote(e.target.value)}
                  placeholder="Amount & timing (e.g., 2 coffees after 14:00)"
                  className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs min-h-[36px]"
                />
              )}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={refinedSugar}
                    onChange={(e) => setRefinedSugar(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Refined Sugar consumed</span>
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {refinedSugar ? 'Yes' : 'Within boundary'}
                </span>
              </label>
              {refinedSugar && (
                <input
                  type="text"
                  value={refinedSugarNote}
                  onChange={(e) => setRefinedSugarNote(e.target.value)}
                  placeholder="Amount or energy crash note..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs min-h-[36px]"
                />
              )}
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-primary)]">
                  <input
                    type="checkbox"
                    checked={ultraProcessed}
                    onChange={(e) => setUltraProcessed(e.target.checked)}
                    className="h-4 w-4 accent-[var(--accent)]"
                  />
                  <span>Ultra-Processed Food consumed</span>
                </span>
                <span className="text-xs text-[var(--text-muted)]">
                  {ultraProcessed ? 'Yes' : 'Within boundary'}
                </span>
              </label>
              {ultraProcessed && (
                <input
                  type="text"
                  value={ultraProcessedNote}
                  onChange={(e) => setUltraProcessedNote(e.target.value)}
                  placeholder="Details or digestive/mood impact..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs min-h-[36px]"
                />
              )}
            </div>
          </div>
        </section>
      </div>

      {/* 6. Menstrual Cycle Tracker (Dynamically shown based on Profile) */}
      {showCycle && (
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                06. Menstrual Cycle Tracker
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Hormonal transitions often interact with BP2 mood and sleep sensitivity.
              </p>
            </div>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={cycleTracked}
                onChange={(e) => setCycleTracked(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Include today</span>
            </label>
          </div>

          {cycleTracked && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <label className="block">
                  <span className="block text-xs text-[var(--text-muted)]">Cycle Day</span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={cycleDay}
                    onChange={(e) => setCycleDay(e.target.value)}
                    placeholder="e.g., 14"
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular text-sm min-h-[40px]"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs text-[var(--text-muted)]">Cycle Phase</span>
                  <select
                    value={cyclePhase}
                    onChange={(e) => setCyclePhase(e.target.value as CyclePhase)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm min-h-[40px]"
                  >
                    <option value="menstrual">Menstrual</option>
                    <option value="follicular">Follicular</option>
                    <option value="ovulation">Ovulation</option>
                    <option value="luteal">Luteal</option>
                    <option value="unsure">Unsure / Irregular</option>
                  </select>
                </label>

                <label className="block">
                  <span className="block text-xs text-[var(--text-muted)]">Flow</span>
                  <select
                    value={cycleFlow}
                    onChange={(e) => setCycleFlow(e.target.value as CycleFlow)}
                    className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm min-h-[40px]"
                  >
                    <option value="none">None</option>
                    <option value="spotting">Spotting</option>
                    <option value="light">Light</option>
                    <option value="moderate">Moderate</option>
                    <option value="heavy">Heavy</option>
                  </select>
                </label>
              </div>

              <div>
                <span className="block text-xs text-[var(--text-muted)]">Cycle Symptoms</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CYCLE_SYMPTOM_OPTIONS.map((symptom) => {
                    const active = cycleSymptoms.includes(symptom);
                    return (
                      <button
                        key={symptom}
                        type="button"
                        onClick={() => toggleArrayItem(cycleSymptoms, symptom, setCycleSymptoms)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                        }`}
                      >
                        {symptom}
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                type="text"
                value={cycleNotes}
                onChange={(e) => setCycleNotes(e.target.value)}
                placeholder="Cycle mood/energy correlation notes..."
                aria-label="Cycle notes"
                className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[38px]"
              />
            </div>
          )}
        </section>
      )}

      {/* 7. Hobbies & Creative Outlets + 9. Physical Health Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Hobbies &amp; Creative Outlets
            </h2>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={hobbyEngaged}
                onChange={(e) => setHobbyEngaged(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Engaged today</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {HOBBY_OPTIONS.map((hobby) => {
              const active = hobbyList.includes(hobby);
              return (
                <button
                  key={hobby}
                  type="button"
                  onClick={() => {
                    setHobbyEngaged(true);
                    toggleArrayItem(hobbyList, hobby, setHobbyList);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[36px] transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {hobby}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customHobby}
              onChange={(e) => setCustomHobby(e.target.value)}
              placeholder="Add custom hobby..."
              aria-label="Custom hobby"
              className="flex-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs min-h-[38px]"
            />
            <button
              type="button"
              onClick={handleAddCustomHobby}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-muted)] min-h-[38px]"
            >
              Add
            </button>
          </div>

          {hobbyEngaged && (
            <div className="grid grid-cols-2 gap-3 pt-1">
              <label className="block">
                <span className="block text-xs text-[var(--text-muted)]">Minutes Spent</span>
                <input
                  type="number"
                  min={0}
                  max={600}
                  value={hobbyDuration}
                  onChange={(e) => setHobbyDuration(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular text-xs min-h-[38px]"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-[var(--text-muted)]">Emotional Impact</span>
                <select
                  value={hobbyImpact}
                  onChange={(e) =>
                    setHobbyImpact(
                      e.target.value as DailyLogEntry['hobbies']['emotionalImpact']
                    )
                  }
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs min-h-[38px]"
                >
                  <option value="grounding">Grounding</option>
                  <option value="joyful">Joyful</option>
                  <option value="neutral">Neutral</option>
                  <option value="frustrating">Frustrating</option>
                </select>
              </label>
            </div>
          )}

          <input
            type="text"
            value={hobbyNotes}
            onChange={(e) => setHobbyNotes(e.target.value)}
            placeholder="Creative notes (optional)"
            aria-label="Hobby notes"
            className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs min-h-[38px]"
          />
        </section>

        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Physical Health Issues
            </h2>
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={hasPhysicalIssues}
                onChange={(e) => setHasPhysicalIssues(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Symptoms present</span>
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {PHYSICAL_ISSUE_OPTIONS.map((issue) => {
              const active = physicalIssues.includes(issue);
              return (
                <button
                  key={issue}
                  type="button"
                  onClick={() => {
                    setHasPhysicalIssues(true);
                    toggleArrayItem(physicalIssues, issue, setPhysicalIssues);
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[36px] transition-colors ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  {issue}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              value={customPhysicalIssue}
              onChange={(e) => setCustomPhysicalIssue(e.target.value)}
              placeholder="Add custom physical symptom..."
              aria-label="Custom physical health issue"
              className="flex-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs min-h-[38px]"
            />
            <button
              type="button"
              onClick={handleAddCustomPhysicalIssue}
              className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-muted)] min-h-[38px]"
            >
              Add
            </button>
          </div>

          {hasPhysicalIssues && (
            <label className="block">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
                <span>Symptom Severity</span>
                <span className="font-mono-tabular text-[var(--accent-ink)]">
                  {physicalSeverity}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={physicalSeverity}
                onChange={(e) => setPhysicalSeverity(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--accent)]"
              />
            </label>
          )}

          <input
            type="text"
            value={physicalNotes}
            onChange={(e) => setPhysicalNotes(e.target.value)}
            placeholder="Physical recovery, fever, or GI notes..."
            aria-label="Physical health notes"
            className="w-full rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs min-h-[38px]"
          />
        </section>
      </div>

      {/* 8. Emotional Shocks & Significant Incidents */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Emotional Shocks &amp; Significant Incidents
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Record sudden stressors, conflicts, or destabilizing events with full space to write.
            </p>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={shockOccurred}
              onChange={(e) => setShockOccurred(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Incident occurred</span>
          </label>
        </div>

        {shockOccurred && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
              <label className="block">
                <div className="flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
                  <span>Shock Intensity Level</span>
                  <span className="font-mono-tabular text-[var(--accent-ink)]">
                    {shockIntensity}/10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={shockIntensity}
                  onChange={(e) => setShockIntensity(Number(e.target.value))}
                  className="mt-2 w-full accent-[var(--accent)]"
                />
              </label>

              <label className="block">
                <span className="block text-xs text-[var(--text-muted)]">Date &amp; Time</span>
                <input
                  type="datetime-local"
                  value={shockOccurredAt}
                  onChange={(e) => setShockOccurredAt(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular text-xs min-h-[40px]"
                />
              </label>
            </div>

            <div>
              <span className="block text-xs text-[var(--text-muted)]">Categories</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {SHOCK_CATEGORIES.map((cat) => {
                  const active = shockCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleArrayItem(shockCategories, cat, setShockCategories)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium min-h-[36px] transition-colors ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                          : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                Detailed Incident Journal
              </span>
              <textarea
                rows={4}
                value={shockJournal}
                onChange={(e) => setShockJournal(e.target.value)}
                placeholder="Write freely about what happened, how your body reacted, and what might help you decompress..."
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-sm leading-relaxed text-[var(--text-primary)]"
              />
            </label>

            {draftHighShockActive && !draftSafetyActive && (
              <SupportGroundingBanner
                reasonText="High-intensity emotional shocks can ripple through the nervous system. Take a slow breath and use a grounding anchor below."
                contacts={crisisContacts}
                onManageContacts={onManageContacts}
              />
            )}
          </div>
        )}
      </section>

      {/* 10. Discreet Safety & Risk Tracking */}
      <section
        aria-labelledby="safety-section-heading"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4"
      >
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2
            id="safety-section-heading"
            className="font-display text-lg font-semibold text-[var(--text-primary)]"
          >
            Safety &amp; Risk Check-In (Private &amp; Discreet)
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Logging honestly helps you and your care team recognize patterns early. Selecting any
            item below quietly surfaces grounding tools and crisis support contacts.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] p-3 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={suicidalThoughts}
              onChange={(e) => setSuicidalThoughts(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span className="text-sm text-[var(--text-primary)]">Suicidal thoughts</span>
          </label>

          <label className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] p-3 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={suicidalAttempt}
              onChange={(e) => setSuicidalAttempt(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span className="text-sm text-[var(--text-primary)]">Suicidal attempt</span>
          </label>

          <label className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] p-3 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={selfHarmThoughts}
              onChange={(e) => setSelfHarmThoughts(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span className="text-sm text-[var(--text-primary)]">Self-harm thoughts</span>
          </label>

          <label className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] p-3 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={selfHarmAct}
              onChange={(e) => setSelfHarmAct(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span className="text-sm text-[var(--text-primary)]">Self-harm act</span>
          </label>
        </div>

        {draftSafetyActive && (
          <div className="space-y-4 pt-2">
            <SupportGroundingBanner
              reasonText="You do not have to carry this alone right now. Grounding steps and your support contacts are right here."
              contacts={crisisContacts}
              onManageContacts={onManageContacts}
            />

            <label className="block">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
                <span>Distress / Urge Intensity</span>
                <span className="font-mono-tabular text-[var(--accent-ink)]">
                  {safetyIntensity}/10
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={safetyIntensity}
                onChange={(e) => setSafetyIntensity(Number(e.target.value))}
                className="mt-1.5 w-full accent-[var(--accent)]"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-medium text-[var(--text-primary)]">
                  Context / What triggered this wave
                </span>
                <textarea
                  rows={3}
                  value={safetyContext}
                  onChange={(e) => setSafetyContext(e.target.value)}
                  placeholder="Optional context..."
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </label>

              <label className="block">
                <span className="block text-xs font-medium text-[var(--text-primary)]">
                  What helps keep you safe right now?
                </span>
                <textarea
                  rows={3}
                  value={safetyReflection}
                  onChange={(e) => setSafetyReflection(e.target.value)}
                  placeholder="Who can you message, or what gentle step feels manageable?"
                  className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm"
                />
              </label>
            </div>
          </div>
        )}
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        {onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-lg border border-[var(--border-subtle)] px-5 py-2.5 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] min-h-[44px]"
          >
            Cancel Editing
          </button>
        )}
        <button
          type="submit"
          className="rounded-lg bg-[var(--accent)] px-6 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] min-h-[44px]"
        >
          {editingEntry ? 'Update Entry' : 'Save Daily Entry'}
        </button>
      </div>
    </form>
  );
}
