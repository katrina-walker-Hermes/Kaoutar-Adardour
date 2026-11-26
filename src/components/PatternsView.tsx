import { ChevronDown, ChevronUp, Download, Edit3, Trash2, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type {
  DailyLogEntry,
  MoodState,
  SeasonalTag,
  SteadyHorizonStore,
  UserProfile,
} from '../types/tracker';
import {
  computePatternInsights,
  filterEntries,
  formatClinicianSummary,
  hasSafetyRisk,
} from '../utils/analytics';
import { MOOD_PALETTES } from '../utils/theme';

interface PatternsViewProps {
  store: SteadyHorizonStore;
  profile: UserProfile;
  entries: DailyLogEntry[];
  onEditEntry: (entry: DailyLogEntry) => void;
  onDeleteEntry: (id: string) => void;
  onImportStore: (imported: SteadyHorizonStore) => void;
  onNavigateLog: () => void;
}

export function PatternsView({
  store,
  profile,
  entries,
  onEditEntry,
  onDeleteEntry,
  onImportStore,
  onNavigateLog,
}: PatternsViewProps) {
  const [moodFilter, setMoodFilter] = useState<MoodState | 'all'>('all');
  const [seasonalFilter, setSeasonalFilter] = useState<SeasonalTag | 'all'>('all');
  const [focusFilter, setFocusFilter] = useState<
    'all' | 'shocks' | 'safety' | 'physical' | 'diet_triggers'
  >('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const insights = computePatternInsights(entries);
  const filteredEntries = filterEntries(entries, {
    mood: moodFilter,
    seasonal: seasonalFilter,
    focus: focusFilter,
    query,
  });

  // Chronological slice (oldest -> newest up to 14 entries) for SVG trend chart
  const chartEntries = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
    .slice(-14);

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `steady-horizon-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadClinicianSummary = () => {
    const text = formatClinicianSummary(profile, entries);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `steady-horizon-summary-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as SteadyHorizonStore;
      if (!parsed || !Array.isArray(parsed.entries)) {
        setImportFeedback('Invalid backup file format.');
        return;
      }
      onImportStore(parsed);
      setImportFeedback(`Imported ${parsed.entries.length} entries successfully.`);
    } catch {
      setImportFeedback('Could not read the selected JSON backup.');
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs text-[var(--text-muted)]">Longitudinal View &amp; Data Ownership</p>
          <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
            Patterns &amp; History
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Explore gentle correlations between mood, sleep, diet boundaries, cycle phases,
            physical health, and emotional shocks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDownloadClinicianSummary}
            disabled={entries.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] disabled:opacity-50 min-h-[40px]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clinician Summary</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] min-h-[40px]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] min-h-[40px]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Import JSON backup"
          />
        </div>
      </div>

      {importFeedback && (
        <p role="status" className="text-xs font-medium text-[var(--accent-ink)]">
          {importFeedback}
        </p>
      )}

      {entries.length === 0 ? (
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            No Patterns Recorded Yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[var(--text-secondary)]">
            Once you log a few days, Steady Horizon will chart your mood intensity, energy, sleep
            rhythm, diet boundaries, and seasonal markers here.
          </p>
          <button
            type="button"
            onClick={onNavigateLog}
            className="mt-5 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-hover)] min-h-[42px]"
          >
            Log First Entry
          </button>
        </section>
      ) : (
        <>
          {/* Summary KPI Strip */}
          <section
            aria-label="Summary metrics"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
          >
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs text-[var(--text-muted)]">Entries Logged</p>
              <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {insights.totalEntries}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs text-[var(--text-muted)]">Avg Intensity</p>
              <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {insights.avgMoodIntensity ?? '—'}/10
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs text-[var(--text-muted)]">Avg Energy</p>
              <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {insights.avgEnergy ?? '—'}/10
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs text-[var(--text-muted)]">Avg Sleep</p>
              <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {insights.avgSleepHours !== null ? `${insights.avgSleepHours}h` : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs text-[var(--text-muted)]">Med Adherence</p>
              <p className="mt-1 font-mono-tabular text-2xl font-semibold text-[var(--text-primary)]">
                {insights.medicationAdherencePct !== null
                  ? `${insights.medicationAdherencePct}%`
                  : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs text-[var(--text-muted)]">Seasonal Flags</p>
              <p className="mt-1 font-mono-tabular text-sm font-semibold text-[var(--text-primary)]">
                {insights.seasonalDepressionCount} Depr · {insights.seasonalHypomaniaCount} Hypo
              </p>
            </div>
          </section>

          {/* Mood, Energy & Sleep Trajectory Chart (SVG) */}
          {chartEntries.length >= 2 && (
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                    Mood Intensity, Energy &amp; Sleep Rhythm
                  </h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Last {chartEntries.length} logged days · Solid line: Energy (1–10) · Dashed
                    line: Mood Intensity (1–10) · Bars: Sleep hours
                  </p>
                </div>
              </div>

              <div className="mt-4 w-full overflow-x-auto">
                <svg
                  viewBox="0 0 720 220"
                  className="w-full min-w-[520px] h-52"
                  role="img"
                  aria-label="Mood intensity, energy, and sleep hours trend chart"
                >
                  {[2, 4, 6, 8, 10].map((val) => {
                    const y = 185 - (val / 10) * 155;
                    return (
                      <g key={val}>
                        <line
                          x1="40"
                          y1={y}
                          x2="700"
                          y2={y}
                          stroke="var(--border-subtle)"
                          strokeWidth="1"
                        />
                        <text
                          x="10"
                          y={y + 4}
                          fontSize="10"
                          fill="var(--text-muted)"
                          fontFamily="var(--font-mono)"
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Sleep Hours Bars */}
                  {chartEntries.map((entry, idx) => {
                    if (entry.sleep.hoursSlept === null) return null;
                    const xStep =
                      chartEntries.length > 1 ? 640 / (chartEntries.length - 1) : 320;
                    const x = 52 + idx * xStep;
                    const clampedSleep = Math.min(12, Math.max(0, entry.sleep.hoursSlept));
                    const barHeight = (clampedSleep / 12) * 155;
                    return (
                      <rect
                        key={`sleep-${entry.id}`}
                        x={x - 8}
                        y={185 - barHeight}
                        width={16}
                        height={barHeight}
                        rx={3}
                        fill="var(--accent-soft)"
                      />
                    );
                  })}

                  {/* Mood Intensity Line (Dashed) */}
                  <polyline
                    fill="none"
                    stroke="var(--text-secondary)"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    points={chartEntries
                      .map((entry, idx) => {
                        const xStep =
                          chartEntries.length > 1 ? 640 / (chartEntries.length - 1) : 320;
                        const x = 52 + idx * xStep;
                        const y = 185 - (entry.mood.intensity / 10) * 155;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />

                  {/* Energy Level Line (Solid Accent) */}
                  <polyline
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    points={chartEntries
                      .map((entry, idx) => {
                        const xStep =
                          chartEntries.length > 1 ? 640 / (chartEntries.length - 1) : 320;
                        const x = 52 + idx * xStep;
                        const y = 185 - (entry.mood.energy / 10) * 155;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />

                  {/* Points & X-axis labels */}
                  {chartEntries.map((entry, idx) => {
                    const xStep =
                      chartEntries.length > 1 ? 640 / (chartEntries.length - 1) : 320;
                    const x = 52 + idx * xStep;
                    const yEnergy = 185 - (entry.mood.energy / 10) * 155;
                    const yIntensity = 185 - (entry.mood.intensity / 10) * 155;
                    return (
                      <g key={`pts-${entry.id}`}>
                        <circle cx={x} cy={yEnergy} r="4" fill="var(--accent)" />
                        <circle cx={x} cy={yIntensity} r="3.5" fill="var(--text-secondary)" />
                        <text
                          x={x}
                          y="206"
                          textAnchor="middle"
                          fontSize="10"
                          fill="var(--text-muted)"
                          fontFamily="var(--font-mono)"
                        >
                          {entry.date.slice(5)}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
            </section>
          )}

          {/* Correlations: Diet Triggers & Cycle Phases */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Diet Boundary Correlations
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Comparing average energy and mood intensity on days with vs. without each item.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                      <th className="py-2 font-medium">Trigger</th>
                      <th className="py-2 text-right font-medium">Days With</th>
                      <th className="py-2 text-right font-medium">Energy With / Without</th>
                      <th className="py-2 text-right font-medium">Intensity With / Without</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] font-mono-tabular">
                    {insights.dietCorrelations.map((row) => (
                      <tr key={row.trigger}>
                        <td className="py-2.5 font-sans font-medium text-[var(--text-primary)]">
                          {row.label}
                        </td>
                        <td className="py-2.5 text-right text-[var(--text-secondary)]">
                          {row.daysWith} / {entries.length}
                        </td>
                        <td className="py-2.5 text-right text-[var(--text-primary)]">
                          {row.avgEnergyWith ?? '—'} / {row.avgEnergyWithout ?? '—'}
                        </td>
                        <td className="py-2.5 text-right text-[var(--text-primary)]">
                          {row.avgIntensityWith ?? '—'} / {row.avgIntensityWithout ?? '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Shocks, Physical Health &amp; Cycle Signals
              </h2>
              <div className="mt-3 space-y-2.5 text-sm text-[var(--text-secondary)]">
                <p>
                  Emotional shocks logged:{' '}
                  <strong className="font-mono-tabular text-[var(--text-primary)]">
                    {insights.shockCount}
                  </strong>{' '}
                  · Physical health symptom days:{' '}
                  <strong className="font-mono-tabular text-[var(--text-primary)]">
                    {insights.physicalIssueCount}
                  </strong>{' '}
                  · Safety check-ins:{' '}
                  <strong className="font-mono-tabular text-[var(--text-primary)]">
                    {insights.safetyCount}
                  </strong>
                </p>

                {insights.cyclePhaseSummary.length > 0 ? (
                  <div className="pt-2 border-t border-[var(--border-subtle)]">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      Cycle Phase Averages
                    </p>
                    <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                      {insights.cyclePhaseSummary.map((c) => (
                        <div
                          key={c.phase}
                          className="rounded-lg bg-[var(--bg-muted)]/60 px-3 py-2"
                        >
                          <div className="font-semibold capitalize text-[var(--text-primary)]">
                            {c.phase} ({c.count}d)
                          </div>
                          <div className="font-mono-tabular text-[var(--text-secondary)]">
                            Intensity {c.avgMoodIntensity} · Energy {c.avgEnergy}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="pt-2 text-xs text-[var(--text-muted)]">
                    Cycle phase averages appear here when menstrual cycle entries are logged.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Filterable Timeline */}
          <section className="space-y-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                  Entry Timeline ({filteredEntries.length})
                </h2>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['all', 'All'],
                      ['shocks', 'Emotional Shocks'],
                      ['physical', 'Physical Issues'],
                      ['diet_triggers', 'Diet Triggers'],
                      ['safety', 'Safety Logs'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setFocusFilter(key)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors min-h-[36px] ${
                        focusFilter === key
                          ? 'bg-[var(--accent)] text-white'
                          : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={moodFilter}
                  onChange={(e) => setMoodFilter(e.target.value as MoodState | 'all')}
                  aria-label="Filter by mood state"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs min-h-[40px]"
                >
                  <option value="all">All mood states</option>
                  {Object.values(MOOD_PALETTES).map((p) => (
                    <option key={p.state} value={p.state}>
                      {p.label}
                    </option>
                  ))}
                </select>

                <select
                  value={seasonalFilter}
                  onChange={(e) => setSeasonalFilter(e.target.value as SeasonalTag | 'all')}
                  aria-label="Filter by seasonal pattern"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs min-h-[40px]"
                >
                  <option value="all">All seasonal tags</option>
                  <option value="seasonal-depression">Seasonal Depression</option>
                  <option value="seasonal-hypomania">Seasonal Hypomania</option>
                  <option value="none">Non-seasonal</option>
                </select>

                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search notes, shocks, physical symptoms..."
                  aria-label="Search timeline entries"
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs min-h-[40px]"
                />
              </div>
            </div>

            {filteredEntries.length === 0 ? (
              <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-sm text-[var(--text-secondary)]">
                No entries match your active filters.
              </p>
            ) : (
              <div className="space-y-3">
                {filteredEntries.map((entry) => {
                  const isExpanded = expandedId === entry.id;
                  const moodInfo = MOOD_PALETTES[entry.mood.state];
                  const safetyPresent = hasSafetyRisk(entry.safety);
                  return (
                    <article
                      key={entry.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <p className="text-xs text-[var(--text-muted)]">
                            <span className="font-mono-tabular">{entry.date}</span>
                            <span aria-hidden="true"> · </span>
                            <span>{entry.isQuickLog ? 'Quick Check-In' : 'Full Entry'}</span>
                            {entry.mood.seasonalTag !== 'none' && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="text-[var(--accent-ink)]">
                                  {entry.mood.seasonalTag === 'seasonal-depression'
                                    ? 'Seasonal Depression'
                                    : 'Seasonal Hypomania'}
                                </span>
                              </>
                            )}
                            {entry.emotionalShock.occurred && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span>Shock {entry.emotionalShock.intensity}/10</span>
                              </>
                            )}
                            {safetyPresent && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="font-medium text-[var(--support-ink)]">
                                  Safety Check-In Noted
                                </span>
                              </>
                            )}
                          </p>
                          <h3 className="mt-1 font-display text-base font-semibold text-[var(--text-primary)]">
                            {moodInfo.label} — Intensity{' '}
                            <span className="font-mono-tabular">{entry.mood.intensity}/10</span>,
                            Energy <span className="font-mono-tabular">{entry.mood.energy}/10</span>
                          </h3>
                          {entry.mood.notes && (
                            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                              {entry.mood.notes}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] min-h-[36px]"
                          >
                            <span>{isExpanded ? 'Less' : 'Details'}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditEntry(entry)}
                            aria-label={`Edit entry from ${entry.date}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] min-h-[36px]"
                          >
                            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteEntry(entry.id)}
                            aria-label={`Delete entry from ${entry.date}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] min-h-[36px]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {isExpanded && (
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">Sleep</p>
                            <p className="mt-0.5 font-mono-tabular">
                              {entry.sleep.hoursSlept !== null
                                ? `${entry.sleep.hoursSlept}h (${entry.sleep.quality || 'unrated'})`
                                : 'Not logged'}
                            </p>
                          </div>

                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">Medications</p>
                            <p className="mt-0.5">
                              {entry.medications.length > 0
                                ? entry.medications
                                    .map((m) => `${m.name}: ${m.status}`)
                                    .join(', ')
                                : 'None logged'}
                            </p>
                          </div>

                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">
                              Physical Activity
                            </p>
                            <p className="mt-0.5">
                              {entry.physicalActivity.performed
                                ? `${entry.physicalActivity.type} (${entry.physicalActivity.durationMinutes}m · ${entry.physicalActivity.postImpact})`
                                : 'Rest day'}
                            </p>
                          </div>

                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">
                              Diet Triggers
                            </p>
                            <p className="mt-0.5">
                              {[
                                entry.diet.caffeine ? 'Caffeine' : null,
                                entry.diet.refinedSugar ? 'Refined Sugar' : null,
                                entry.diet.ultraProcessed ? 'Ultra-Processed' : null,
                              ]
                                .filter(Boolean)
                                .join(', ') || 'Within boundaries'}
                            </p>
                          </div>

                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">
                              Hobbies &amp; Outlets
                            </p>
                            <p className="mt-0.5">
                              {entry.hobbies.engaged && entry.hobbies.activities.length > 0
                                ? `${entry.hobbies.activities.join(', ')} (${entry.hobbies.emotionalImpact})`
                                : 'None logged'}
                            </p>
                          </div>

                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">
                              Physical Health
                            </p>
                            <p className="mt-0.5">
                              {entry.physicalHealth.hasIssues &&
                              entry.physicalHealth.issues.length > 0
                                ? `${entry.physicalHealth.issues.join(', ')} (${entry.physicalHealth.severity}/10)`
                                : 'No acute issues'}
                            </p>
                          </div>

                          {entry.cycle.tracked && (
                            <div>
                              <p className="font-semibold text-[var(--text-primary)]">
                                Menstrual Cycle
                              </p>
                              <p className="mt-0.5 capitalize">
                                Day {entry.cycle.cycleDay ?? '?'} · {entry.cycle.phase} · Flow:{' '}
                                {entry.cycle.flow}
                              </p>
                            </div>
                          )}

                          {entry.emotionalShock.occurred && (
                            <div className="sm:col-span-2 lg:col-span-3 border-t border-[var(--border-subtle)] pt-3">
                              <p className="font-semibold text-[var(--text-primary)]">
                                Emotional Shock Journal (Intensity{' '}
                                {entry.emotionalShock.intensity}/10)
                              </p>
                              <p className="mt-1 leading-relaxed">
                                {entry.emotionalShock.journal || 'No written reflection.'}
                              </p>
                            </div>
                          )}

                          {safetyPresent && (
                            <div className="sm:col-span-2 lg:col-span-3 border-t border-[var(--border-subtle)] pt-3">
                              <p className="font-semibold text-[var(--support-ink)]">
                                Safety Check-In Notes
                              </p>
                              <p className="mt-1">
                                {[
                                  entry.safety.suicidalThoughts ? 'Suicidal thoughts' : null,
                                  entry.safety.suicidalAttempt ? 'Suicidal attempt' : null,
                                  entry.safety.selfHarmThoughts ? 'Self-harm thoughts' : null,
                                  entry.safety.selfHarmAct ? 'Self-harm act' : null,
                                ]
                                  .filter(Boolean)
                                  .join(', ')}
                                {entry.safety.context ? ` — ${entry.safety.context}` : ''}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
