import { Bookmark, Check, RefreshCw, Trash2 } from 'lucide-react';
import type { DailyLogEntry, SavedAffirmation, UserProfile } from '../types/tracker';
import { buildAffirmationPromptPayload } from '../utils/affirmationContext';
import { MOOD_PALETTES } from '../utils/theme';

interface AffirmationsViewProps {
  profile: UserProfile;
  entries: DailyLogEntry[];
  todayAffirmation: SavedAffirmation | null;
  favoriteAffirmations: SavedAffirmation[];
  loading: boolean;
  error: string | null;
  onGenerate: () => void;
  onToggleSaveFavorite: (affirmation: SavedAffirmation) => void;
  onDeleteFavorite: (id: string) => void;
}

export function AffirmationsView({
  profile,
  entries,
  todayAffirmation,
  favoriteAffirmations,
  loading,
  error,
  onGenerate,
  onToggleSaveFavorite,
  onDeleteFavorite,
}: AffirmationsViewProps) {
  const contextPayload = buildAffirmationPromptPayload(profile, entries);
  const isSaved =
    todayAffirmation !== null &&
    favoriteAffirmations.some(
      (item) => item.id === todayAffirmation.id || item.text === todayAffirmation.text
    );

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs text-[var(--text-muted)]">Gemini-Powered Reflection</p>
          <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            AI Daily Affirmations
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--text-secondary)]">
            Grounded, realistic encouragement tailored to your name and recent biological,
            emotional, and lifestyle logs—never dismissive or overly cheery.
          </p>
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors whitespace-nowrap min-h-[42px]"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{todayAffirmation ? 'Regenerate Affirmation' : 'Generate Today’s Affirmation'}</span>
        </button>
      </div>

      {/* Context Signals informing the reflection */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-1 border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Context Considered Today
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            {contextPayload.safetyPrioritized
              ? 'Safety-first tone active: prioritizing grounding, emotional pacing, and reaching out for support.'
              : 'Balanced reflection mode: adapting to your latest mood, energy, habits, and body signals.'}
          </p>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {contextPayload.contextSignals.map((signal, idx) => (
            <span key={signal}>
              {idx > 0 && <span aria-hidden="true"> · </span>}
              <span>{signal}</span>
            </span>
          ))}
        </p>
      </section>

      {/* Active Affirmation Card */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        {loading ? (
          <div className="space-y-3 py-4" aria-live="polite">
            <div className="h-5 w-11/12 rounded bg-[var(--bg-muted)] animate-pulse" />
            <div className="h-5 w-full rounded bg-[var(--bg-muted)] animate-pulse" />
            <div className="h-5 w-4/5 rounded bg-[var(--bg-muted)] animate-pulse" />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4 text-sm text-[var(--text-primary)]"
          >
            <p className="font-medium">Unable to generate affirmation</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{error}</p>
          </div>
        ) : todayAffirmation ? (
          <div className="space-y-5 max-w-3xl">
            <p className="text-xs text-[var(--text-muted)]">
              Tailored for {MOOD_PALETTES[todayAffirmation.moodState].label}
              {todayAffirmation.safetyPrioritized ? ' · Safety-first grounding tone' : ''}
            </p>
            <blockquote className="font-display text-xl sm:text-2xl leading-relaxed text-[var(--text-primary)]">
              “{todayAffirmation.text}”
            </blockquote>

            {todayAffirmation.focusNote && (
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {todayAffirmation.focusNote}
              </p>
            )}

            {todayAffirmation.groundingSuggestion && (
              <div className="border-t border-[var(--border-subtle)] pt-4 text-sm text-[var(--text-secondary)]">
                <span className="font-semibold text-[var(--text-primary)]">
                  Practical grounding step:{' '}
                </span>
                {todayAffirmation.groundingSuggestion}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onToggleSaveFavorite(todayAffirmation)}
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] min-h-[40px]"
              >
                {isSaved ? (
                  <>
                    <Check className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                    <span>Saved to Favorites</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    <span>Save to Favorites</span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="py-4 max-w-2xl">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Ready for Today’s Reflection
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Click “Generate Today’s Affirmation” to create a quiet, grounded message shaped by
              your current state and recent entries.
            </p>
          </div>
        )}
      </section>

      {/* Saved Favorites */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-[var(--border-subtle)] pb-2">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Saved Affirmations
          </h2>
          <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
            {favoriteAffirmations.length} saved
          </span>
        </div>

        {favoriteAffirmations.length === 0 ? (
          <p className="text-sm text-[var(--text-secondary)]">
            Reflections you save as favorites stay here for harder days when words feel far away.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {favoriteAffirmations.map((fav) => (
              <article
                key={fav.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    <span className="font-mono-tabular">{fav.createdAt.slice(0, 10)}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{MOOD_PALETTES[fav.moodState].shortLabel}</span>
                  </p>
                  <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--text-primary)]">
                    “{fav.text}”
                  </p>
                  {fav.groundingSuggestion && (
                    <p className="mt-2 text-xs text-[var(--text-secondary)]">
                      Step: {fav.groundingSuggestion}
                    </p>
                  )}
                </div>

                <div className="flex justify-end border-t border-[var(--border-subtle)] pt-3">
                  <button
                    type="button"
                    onClick={() => onDeleteFavorite(fav.id)}
                    aria-label={`Remove saved affirmation from ${fav.createdAt.slice(0, 10)}`}
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] min-h-[36px]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
