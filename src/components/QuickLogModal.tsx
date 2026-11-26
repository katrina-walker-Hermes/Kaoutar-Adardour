import { X } from 'lucide-react';
import { useState } from 'react';
import type {
  CrisisContact,
  DailyLogEntry,
  MedicationItem,
  MedicationLog,
  MoodState,
} from '../types/tracker';
import { inferCurrentSeason, MOOD_PALETTES } from '../utils/theme';
import { SupportGroundingBanner } from './SupportGroundingBanner';

interface QuickLogModalProps {
  open: boolean;
  onClose: () => void;
  medications: MedicationItem[];
  crisisContacts: CrisisContact[];
  onSaveEntry: (entry: DailyLogEntry) => void;
}

const MOOD_LIST: MoodState[] = ['depressive', 'low', 'neutral', 'irritable', 'hypomanic', 'mixed'];

export function QuickLogModal({
  open,
  onClose,
  medications,
  crisisContacts,
  onSaveEntry,
}: QuickLogModalProps) {
  const [moodState, setMoodState] = useState<MoodState>('low');
  const [intensity, setIntensity] = useState(5);
  const [energy, setEnergy] = useState(4);
  const [hoursSlept, setHoursSlept] = useState('7');
  const [medsTakenAll, setMedsTakenAll] = useState(true);
  const [safetyDistress, setSafetyDistress] = useState(false);
  const [note, setNote] = useState('');

  if (!open) return null;

  const todayStr = new Date().toISOString().slice(0, 10);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nowIso = new Date().toISOString();
    const activeMeds = medications.filter((m) => m.active);
    const medLogs: MedicationLog[] = activeMeds.map((m) => ({
      medicationId: m.id,
      name: m.name,
      dosage: m.dosage,
      status: medsTakenAll ? 'taken' : 'missed',
      takenTime: medsTakenAll ? m.scheduledTime : '',
      sideEffects: '',
    }));

    const parsedSleep = hoursSlept.trim() === '' ? null : Number(hoursSlept);

    const entry: DailyLogEntry = {
      id: `entry-${Date.now()}`,
      date: todayStr,
      createdAt: nowIso,
      updatedAt: nowIso,
      isQuickLog: true,
      mood: {
        state: moodState,
        intensity,
        energy,
        seasonalTag: 'none',
        seasonContext: inferCurrentSeason(todayStr),
        daylightHoursNote: '',
        notes: note.trim(),
      },
      sleep: {
        hoursSlept: parsedSleep !== null && !Number.isNaN(parsedSleep) ? parsedSleep : null,
        quality: '',
        bedtime: '',
        wakeTime: '',
        routineConsistent: false,
      },
      medications: medLogs,
      physicalActivity: {
        performed: false,
        type: 'Rest Day',
        durationMinutes: 0,
        intensity: 'gentle',
        postImpact: 'unchanged',
        notes: '',
      },
      diet: {
        caffeine: false,
        caffeineNote: '',
        refinedSugar: false,
        refinedSugarNote: '',
        ultraProcessed: false,
        ultraProcessedNote: '',
      },
      cycle: {
        tracked: false,
        cycleDay: null,
        phase: 'unsure',
        flow: 'none',
        symptoms: [],
        notes: '',
      },
      hobbies: {
        engaged: false,
        activities: [],
        durationMinutes: 0,
        emotionalImpact: 'neutral',
        notes: '',
      },
      emotionalShock: {
        occurred: false,
        intensity: 1,
        categories: [],
        occurredAt: '',
        journal: '',
      },
      physicalHealth: {
        hasIssues: false,
        issues: [],
        severity: 1,
        notes: '',
      },
      safety: {
        suicidalThoughts: safetyDistress,
        suicidalAttempt: false,
        selfHarmThoughts: false,
        selfHarmAct: false,
        intensity: safetyDistress ? 5 : 1,
        context: safetyDistress ? 'Logged via 30-second Quick Check-In' : '',
        reflection: '',
      },
    };

    onSaveEntry(entry);
    setNote('');
    setSafetyDistress(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-log-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <p className="text-xs text-[var(--text-muted)]">30-Second Low-Energy Mode</p>
            <h2
              id="quick-log-title"
              className="font-display text-xl font-semibold text-[var(--text-primary)]"
            >
              Quick Check-In
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Quick Check-In"
            className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] min-h-[40px] min-w-[40px] flex items-center justify-center"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <span className="block text-sm font-medium text-[var(--text-primary)]">
              How does your mood feel right now?
            </span>
            <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {MOOD_LIST.map((state) => {
                const palette = MOOD_PALETTES[state];
                const selected = moodState === state;
                return (
                  <button
                    key={state}
                    type="button"
                    onClick={() => setMoodState(state)}
                    className={`rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors min-h-[44px] ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                    }`}
                  >
                    {palette.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-primary)]">
                <span>Mood Intensity</span>
                <span className="font-mono-tabular text-[var(--accent-ink)]">{intensity}/10</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                Hours slept last night
              </span>
              <input
                type="number"
                step="0.5"
                min={0}
                max={24}
                value={hoursSlept}
                onChange={(e) => setHoursSlept(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] min-h-[42px]"
              />
            </label>

            <label className="flex items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] px-3 py-2.5 min-h-[42px] cursor-pointer">
              <input
                type="checkbox"
                checked={medsTakenAll}
                onChange={(e) => setMedsTakenAll(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span className="text-xs font-medium text-[var(--text-primary)]">
                {medications.some((m) => m.active)
                  ? 'Scheduled medications taken'
                  : 'Routine / meds kept on track'}
              </span>
            </label>
          </div>

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)]/60 p-3.5">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={safetyDistress}
                onChange={(e) => setSafetyDistress(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
              />
              <span className="text-xs leading-relaxed text-[var(--text-primary)]">
                I am experiencing suicidal or self-harm thoughts right now (opens immediate
                grounding &amp; support resources)
              </span>
            </label>
          </div>

          {safetyDistress && (
            <SupportGroundingBanner
              compact
              reasonText="Thank you for being honest about where you are right now. Take one steady breath."
              contacts={crisisContacts}
            />
          )}

          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">
              Brief note (optional)
            </span>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="One sentence is plenty on low-energy days..."
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] min-h-[42px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)] min-h-[42px]"
            >
              Save Quick Check-In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
