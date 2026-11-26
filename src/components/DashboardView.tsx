import { Bookmark, Check, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import type {
  CrisisContact,
  DailyLogEntry,
  NavTab,
  SavedAffirmation,
  SexOption,
  UserProfile,
} from '../types/tracker';
import { evaluateSupportBanner } from '../utils/analytics';
import { getSortedEntriesDesc, MOOD_PALETTES, shouldShowCycleTracking } from '../utils/theme';
import { PrefaceCard } from './PrefaceCard';
import { SupportGroundingBanner } from './SupportGroundingBanner';

interface DashboardViewProps {
  profile: UserProfile;
  entries: DailyLogEntry[];
  crisisContacts: CrisisContact[];
  todayAffirmation: SavedAffirmation | null;
  favoriteAffirmations: SavedAffirmation[];
  affirmationLoading: boolean;
  affirmationError: string | null;
  onGenerateAffirmation: () => void;
  onToggleSaveFavorite: (affirmation: SavedAffirmation) => void;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenQuickLog: () => void;
  onLoadSampleData: () => void;
}

export function DashboardView({
  profile,
  entries,
  crisisContacts,
  todayAffirmation,
  favoriteAffirmations,
  affirmationLoading,
  affirmationError,
  onGenerateAffirmation,
  onToggleSaveFavorite,
  onUpdateProfile,
  onNavigate,
  onOpenQuickLog,
  onLoadSampleData,
}: DashboardViewProps) {
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [ageDraft, setAgeDraft] = useState(profile.age !== null ? String(profile.age) : '');
  const [sexDraft, setSexDraft] = useState<SexOption>(profile.sex);
  const [profileSavedNotice, setProfileSavedNotice] = useState(false);

  const sortedEntries = getSortedEntriesDesc(entries);
  const latestEntry = sortedEntries[0] ?? null;
  const activeMoodState =
    profile.themeMode === 'locked_neutral'
      ? 'neutral'
      : profile.themeMode === 'preview'
        ? profile.previewMood
        : latestEntry?.mood.state ?? 'neutral';
  const activePalette = MOOD_PALETTES[activeMoodState];
  const supportStatus = evaluateSupportBanner(entries);

  const isFavorite =
    todayAffirmation !== null &&
    favoriteAffirmations.some((item) => item.id === todayAffirmation.id || item.text === todayAffirmation.text);

  const handleOnboardingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = ageDraft.trim() === '' ? null : Number(ageDraft);
    onUpdateProfile({
      name: nameDraft.trim(),
      age: parsedAge !== null && !Number.isNaN(parsedAge) && parsedAge > 0 ? parsedAge : null,
      sex: sexDraft,
      onboardingCompleted: true,
    });
    setProfileSavedNotice(true);
    window.setTimeout(() => setProfileSavedNotice(false), 3000);
  };

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="space-y-8">
      {/* Greeting & Theme Workspace Strip */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            {todayFormatted}
            <span aria-hidden="true"> · </span>
            <span>
              Theme palette: {activePalette.paletteName} ({activePalette.shortLabel})
            </span>
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            {profile.name ? `Welcome back, ${profile.name}` : 'Welcome to Steady Horizon'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            A calm, private place to notice your rhythms, track daily shifts without judgment, and
            ground yourself one step at a time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              onUpdateProfile({
                themeMode: profile.themeMode === 'locked_neutral' ? 'auto' : 'locked_neutral',
              })
            }
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap min-h-[40px]"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {profile.themeMode === 'locked_neutral'
                ? 'Palette Locked (Calm Neutral)'
                : 'Auto-Adapting to Latest Mood'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('log')}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap min-h-[40px]"
          >
            Log Full Day
          </button>
        </div>
      </section>

      {/* Support & Grounding Banner when triggered by recent safety/shock */}
      {supportStatus.show && (
        <SupportGroundingBanner
          reasonText={supportStatus.details}
          contacts={crisisContacts}
          onManageContacts={() => onNavigate('profile')}
        />
      )}

      {/* Preface Card (Calibri Light Italic) */}
      <PrefaceCard
        collapsed={profile.prefaceCollapsed}
        onToggleCollapse={() =>
          onUpdateProfile({ prefaceCollapsed: !profile.prefaceCollapsed })
        }
      />

      {/* Personal Identification Setup (shown cleanly until completed) */}
      {!profile.onboardingCompleted && (
        <section
          aria-labelledby="onboarding-heading"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 theme-transition"
        >
          <div className="flex flex-col gap-1 border-b border-[var(--border-subtle)] pb-4">
            <p className="text-xs text-[var(--text-muted)]">Personalization &amp; Privacy</p>
            <h2
              id="onboarding-heading"
              className="font-display text-xl font-semibold text-[var(--text-primary)]"
            >
              Tell Steady Horizon Who You Are
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Stored strictly on your device. Your preferences tailor your greeting, affirmations,
              and whether menstrual cycle tracking appears automatically.
            </p>
          </div>

          <form
            onSubmit={handleOnboardingSubmit}
            className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
          >
            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                Preferred Name
              </span>
              <input
                type="text"
                value={nameDraft}
                onChange={(e) => setNameDraft(e.target.value)}
                placeholder="e.g., Maya"
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] min-h-[42px]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-primary)]">Age</span>
              <input
                type="number"
                min={13}
                max={120}
                value={ageDraft}
                onChange={(e) => setAgeDraft(e.target.value)}
                placeholder="Optional"
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] min-h-[42px]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-primary)]">
                Sex (tailors cycle module visibility)
              </span>
              <select
                value={sexDraft}
                onChange={(e) => setSexDraft(e.target.value as SexOption)}
                className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] min-h-[42px]"
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="intersex_other">Intersex / Other</option>
                <option value="prefer_not_to_say">Prefer not to say</option>
              </select>
            </label>

            <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-2">
              <p className="text-xs text-[var(--text-muted)]">
                You can update your profile or toggle cycle tracking anytime in Profile &amp;
                Support.
              </p>
              <div className="flex items-center gap-3">
                {entries.length === 0 && (
                  <button
                    type="button"
                    onClick={onLoadSampleData}
                    className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] min-h-[40px]"
                  >
                    Explore with 14-Day Sample Data
                  </button>
                )}
                <button
                  type="submit"
                  className="rounded-lg bg-[var(--accent)] px-5 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)] min-h-[40px]"
                >
                  Save Profile
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {profileSavedNotice && (
        <p role="status" className="text-xs font-medium text-[var(--accent-ink)]">
          Profile saved locally on this device.
        </p>
      )}

      {/* Primary Two-Column Focus: Today's AI Affirmation & Latest Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* AI Daily Affirmation Home Card */}
        <section
          aria-labelledby="daily-affirmation-heading"
          className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 flex flex-col justify-between theme-transition"
        >
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Context-Aware Reflection</p>
                <h2
                  id="daily-affirmation-heading"
                  className="font-display text-xl font-semibold text-[var(--text-primary)]"
                >
                  Today’s Grounded Affirmation
                </h2>
              </div>
              <button
                type="button"
                onClick={onGenerateAffirmation}
                disabled={affirmationLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] disabled:opacity-50 transition-colors whitespace-nowrap min-h-[40px]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${affirmationLoading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{todayAffirmation ? 'Regenerate' : 'Generate Affirmation'}</span>
              </button>
            </div>

            <div className="mt-5">
              {affirmationLoading ? (
                <div className="space-y-2.5 py-3" aria-live="polite">
                  <div className="h-4 w-full rounded bg-[var(--bg-muted)] animate-pulse" />
                  <div className="h-4 w-11/12 rounded bg-[var(--bg-muted)] animate-pulse" />
                  <div className="h-4 w-3/4 rounded bg-[var(--bg-muted)] animate-pulse" />
                </div>
              ) : affirmationError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4 text-sm text-[var(--text-secondary)]"
                >
                  {affirmationError}
                </div>
              ) : todayAffirmation ? (
                <div className="space-y-4">
                  <p className="text-base sm:text-lg leading-relaxed text-[var(--text-primary)]">
                    “{todayAffirmation.text}”
                  </p>
                  {todayAffirmation.focusNote && (
                    <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                      {todayAffirmation.focusNote}
                    </p>
                  )}
                  {todayAffirmation.groundingSuggestion && (
                    <div className="border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--text-primary)]">Gentle step: </span>
                      {todayAffirmation.groundingSuggestion}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-lg bg-[var(--bg-muted)]/60 p-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                  Generate a personalized reflection shaped around your mood, seasonal rhythm,
                  sleep, physical health, cycle, and recent events.
                </div>
              )}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={() => onNavigate('affirmations')}
              className="text-xs font-medium text-[var(--accent-ink)] hover:underline underline-offset-4"
            >
              Open Affirmation Library ({favoriteAffirmations.length} saved)
            </button>

            {todayAffirmation && (
              <button
                type="button"
                onClick={() => onToggleSaveFavorite(todayAffirmation)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] min-h-[38px]"
              >
                {isFavorite ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                    <span>Saved to Favorites</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save Favorite</span>
                  </>
                )}
              </button>
            )}
          </div>
        </section>

        {/* Latest Check-In Snapshot or Clean Empty State */}
        <section
          aria-labelledby="snapshot-heading"
          className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 flex flex-col justify-between theme-transition"
        >
          {latestEntry ? (
            <>
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[var(--text-muted)]">
                      Latest Entry · <span className="font-mono-tabular">{latestEntry.date}</span>
                    </p>
                    <h2
                      id="snapshot-heading"
                      className="font-display text-xl font-semibold text-[var(--text-primary)]"
                    >
                      {MOOD_PALETTES[latestEntry.mood.state].label}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onOpenQuickLog}
                    className="rounded-lg border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] whitespace-nowrap min-h-[40px]"
                  >
                    30s Quick Check-In
                  </button>
                </div>

                <dl className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-4 border-t border-[var(--border-subtle)] pt-4">
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Intensity &amp; Energy</dt>
                    <dd className="mt-1 font-mono-tabular text-sm font-medium text-[var(--text-primary)]">
                      {latestEntry.mood.intensity}/10 · {latestEntry.mood.energy}/10
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Sleep</dt>
                    <dd className="mt-1 font-mono-tabular text-sm font-medium text-[var(--text-primary)]">
                      {latestEntry.sleep.hoursSlept !== null
                        ? `${latestEntry.sleep.hoursSlept}h`
                        : 'Not logged'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Medications</dt>
                    <dd className="mt-1 font-mono-tabular text-sm font-medium text-[var(--text-primary)]">
                      {latestEntry.medications.length > 0
                        ? `${latestEntry.medications.filter((m) => m.status === 'taken').length}/${latestEntry.medications.length} taken`
                        : 'None listed'}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Diet Boundaries</dt>
                    <dd className="mt-1 text-sm text-[var(--text-primary)]">
                      {[
                        latestEntry.diet.caffeine ? 'Caffeine' : null,
                        latestEntry.diet.refinedSugar ? 'Sugar' : null,
                        latestEntry.diet.ultraProcessed ? 'Processed' : null,
                      ]
                        .filter(Boolean)
                        .join(', ') || 'All clear'}
                    </dd>
                  </div>

                  {shouldShowCycleTracking(profile) && (
                    <div>
                      <dt className="text-xs text-[var(--text-muted)]">Cycle Phase</dt>
                      <dd className="mt-1 text-sm capitalize text-[var(--text-primary)]">
                        {latestEntry.cycle.tracked
                          ? `${latestEntry.cycle.phase}${latestEntry.cycle.cycleDay ? ` · D${latestEntry.cycle.cycleDay}` : ''}`
                          : 'Not logged'}
                      </dd>
                    </div>
                  )}

                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Physical Health</dt>
                    <dd className="mt-1 text-sm text-[var(--text-primary)]">
                      {latestEntry.physicalHealth.hasIssues &&
                      latestEntry.physicalHealth.issues.length > 0
                        ? latestEntry.physicalHealth.issues.slice(0, 2).join(', ')
                        : 'No acute issues'}
                    </dd>
                  </div>
                </dl>

                {latestEntry.mood.seasonalTag !== 'none' && (
                  <p className="mt-4 text-xs text-[var(--accent-ink)]">
                    Seasonal marker:{' '}
                    {latestEntry.mood.seasonalTag === 'seasonal-depression'
                      ? 'Seasonal Depression'
                      : 'Seasonal Hypomania'}{' '}
                    ({latestEntry.mood.seasonContext})
                  </p>
                )}

                {latestEntry.mood.notes && (
                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                    “{latestEntry.mood.notes}”
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="text-xs font-medium text-[var(--accent-ink)] hover:underline underline-offset-4"
                >
                  View Patterns &amp; {entries.length} Total Entries
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('log')}
                  className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  Add Detailed Entry →
                </button>
              </div>
            </>
          ) : (
            <div className="flex h-full flex-col justify-between">
              <div>
                <p className="text-xs text-[var(--text-muted)]">Ready When You Are</p>
                <h2
                  id="snapshot-heading"
                  className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]"
                >
                  Begin Your Daily Rhythm
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  Your dashboard will reflect your latest mood palette, sleep consistency,
                  medication check-ins, seasonal shifts, cycle context, diet triggers, and physical
                  well-being as soon as you record your first entry.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate('log')}
                  className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)] min-h-[40px]"
                >
                  Log First Entry
                </button>
                <button
                  type="button"
                  onClick={onOpenQuickLog}
                  className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] min-h-[40px]"
                >
                  30s Quick Check-In
                </button>
                <button
                  type="button"
                  onClick={onLoadSampleData}
                  className="text-xs font-medium text-[var(--accent-ink)] hover:underline underline-offset-4 px-2 py-2"
                >
                  Load 14-Day Sample Data
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
