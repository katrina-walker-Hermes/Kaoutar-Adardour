import { useEffect, useState } from 'react';
import { AffirmationsView } from './components/AffirmationsView';
import { DashboardView } from './components/DashboardView';
import { LogEntryView } from './components/LogEntryView';
import { PatternsView } from './components/PatternsView';
import { ProfileSupportView } from './components/ProfileSupportView';
import { QuickLogModal } from './components/QuickLogModal';
import { TopNav } from './components/TopNav';
import type {
  CrisisContact,
  DailyLogEntry,
  MedicationItem,
  NavTab,
  SavedAffirmation,
  SteadyHorizonStore,
  UserProfile,
} from './types/tracker';
import { buildAffirmationPromptPayload } from './utils/affirmationContext';
import { applySampleData, createInitialStore, loadStore, saveStore } from './utils/storage';
import { MOOD_PALETTES, resolveActiveMoodTheme } from './utils/theme';

export default function App() {
  const [store, setStore] = useState<SteadyHorizonStore>(() => {
    const loaded = loadStore();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' && !loaded.profile.onboardingCompleted) {
        return {
          ...loaded,
          profile: { ...loaded.profile, onboardingCompleted: true },
        };
      }
    }
    return loaded;
  });

  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [quickLogOpen, setQuickLogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<DailyLogEntry | null>(null);
  const [affirmationLoading, setAffirmationLoading] = useState(false);
  const [affirmationError, setAffirmationError] = useState<string | null>(null);
  const [statusToast, setStatusToast] = useState<string | null>(null);

  // Persist store to localStorage whenever state updates
  useEffect(() => {
    saveStore(store);
  }, [store]);

  // Apply dynamic mood-linked theme CSS variables smoothly
  const activeMoodState = resolveActiveMoodTheme(store.profile, store.entries);
  useEffect(() => {
    const palette = MOOD_PALETTES[activeMoodState];
    const root = document.documentElement;
    for (const [key, value] of Object.entries(palette.cssVars)) {
      root.style.setProperty(key, value);
    }
    root.dataset.moodTheme = activeMoodState;
  }, [activeMoodState]);

  const showToast = (msg: string) => {
    setStatusToast(msg);
    window.setTimeout(() => setStatusToast(null), 3500);
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    setStore((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  };

  const handleSaveEntry = (entry: DailyLogEntry) => {
    setStore((prev) => {
      const exists = prev.entries.some((e) => e.id === entry.id);
      const nextEntries = exists
        ? prev.entries.map((e) => (e.id === entry.id ? entry : e))
        : [entry, ...prev.entries];
      return {
        ...prev,
        entries: nextEntries,
      };
    });
    setEditingEntry(null);
    setActiveTab('today');
    showToast(entry.isQuickLog ? 'Quick check-in saved.' : 'Daily entry saved locally.');
  };

  const handleDeleteEntry = (id: string) => {
    setStore((prev) => ({
      ...prev,
      entries: prev.entries.filter((e) => e.id !== id),
    }));
    showToast('Entry removed.');
  };

  const handleAddMedication = (med: Omit<MedicationItem, 'id'>): MedicationItem => {
    const newItem: MedicationItem = {
      ...med,
      id: `med-${Date.now()}`,
    };
    setStore((prev) => ({
      ...prev,
      medications: [...prev.medications, newItem],
    }));
    return newItem;
  };

  const handleToggleMedicationActive = (id: string) => {
    setStore((prev) => ({
      ...prev,
      medications: prev.medications.map((m) =>
        m.id === id ? { ...m, active: !m.active } : m
      ),
    }));
  };

  const handleDeleteMedication = (id: string) => {
    setStore((prev) => ({
      ...prev,
      medications: prev.medications.filter((m) => m.id !== id),
    }));
  };

  const handleAddCrisisContact = (contact: Omit<CrisisContact, 'id'>) => {
    const newContact: CrisisContact = {
      ...contact,
      id: `contact-${Date.now()}`,
    };
    setStore((prev) => ({
      ...prev,
      crisisContacts: [...prev.crisisContacts, newContact],
    }));
  };

  const handleDeleteCrisisContact = (id: string) => {
    setStore((prev) => ({
      ...prev,
      crisisContacts: prev.crisisContacts.filter((c) => c.id !== id),
    }));
  };

  const handleGenerateAffirmation = async () => {
    setAffirmationLoading(true);
    setAffirmationError(null);
    try {
      const payload = buildAffirmationPromptPayload(store.profile, store.entries);
      const response = await fetch('/api/affirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: payload.userName,
          safetyPrioritized: payload.safetyPrioritized,
          latestMoodState: payload.latestMoodState,
          promptSummary: payload.promptSummary,
          previousAffirmation: store.todayAffirmation?.text ?? '',
        }),
      });

      const data = (await response.json()) as {
        affirmation?: string;
        focusNote?: string;
        groundingSuggestion?: string;
        safetyPrioritized?: boolean;
        error?: string;
      };

      if (!response.ok || !data.affirmation) {
        setAffirmationError(data.error || 'Could not generate affirmation right now.');
        return;
      }

      const generated: SavedAffirmation = {
        id: `aff-${Date.now()}`,
        text: data.affirmation,
        focusNote: data.focusNote ?? '',
        groundingSuggestion: data.groundingSuggestion ?? '',
        moodState: activeMoodState,
        safetyPrioritized: Boolean(data.safetyPrioritized),
        createdAt: new Date().toISOString(),
      };

      setStore((prev) => ({
        ...prev,
        todayAffirmation: generated,
      }));
    } catch {
      setAffirmationError('Network error while reaching the affirmation service.');
    } finally {
      setAffirmationLoading(false);
    }
  };

  const handleToggleSaveFavorite = (affirmation: SavedAffirmation) => {
    setStore((prev) => {
      const exists = prev.favoriteAffirmations.some(
        (item) => item.id === affirmation.id || item.text === affirmation.text
      );
      return {
        ...prev,
        favoriteAffirmations: exists
          ? prev.favoriteAffirmations.filter(
              (item) => item.id !== affirmation.id && item.text !== affirmation.text
            )
          : [affirmation, ...prev.favoriteAffirmations],
      };
    });
  };

  const handleDeleteFavorite = (id: string) => {
    setStore((prev) => ({
      ...prev,
      favoriteAffirmations: prev.favoriteAffirmations.filter((item) => item.id !== id),
    }));
  };

  const handleLoadSampleData = () => {
    setStore((prev) => applySampleData(prev));
    showToast('Loaded 14-day sample patterns locally.');
  };

  const handleResetAllData = () => {
    setStore(createInitialStore());
    setEditingEntry(null);
    setActiveTab('today');
    showToast('All local data cleared.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] theme-transition">
      <TopNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          if (tab !== 'log') setEditingEntry(null);
          setActiveTab(tab);
        }}
        onOpenQuickLog={() => setQuickLogOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {statusToast && (
          <div
            role="status"
            aria-live="polite"
            className="mb-6 rounded-lg border border-[var(--border-subtle)] bg-[var(--accent-soft)] px-4 py-2.5 text-xs font-medium text-[var(--accent-ink)]"
          >
            {statusToast}
          </div>
        )}

        {activeTab === 'today' && (
          <DashboardView
            profile={store.profile}
            entries={store.entries}
            crisisContacts={store.crisisContacts}
            todayAffirmation={store.todayAffirmation}
            favoriteAffirmations={store.favoriteAffirmations}
            affirmationLoading={affirmationLoading}
            affirmationError={affirmationError}
            onGenerateAffirmation={handleGenerateAffirmation}
            onToggleSaveFavorite={handleToggleSaveFavorite}
            onUpdateProfile={handleUpdateProfile}
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenQuickLog={() => setQuickLogOpen(true)}
            onLoadSampleData={handleLoadSampleData}
          />
        )}

        {activeTab === 'log' && (
          <LogEntryView
            key={editingEntry?.id ?? 'new-entry'}
            profile={store.profile}
            medications={store.medications}
            crisisContacts={store.crisisContacts}
            entries={store.entries}
            editingEntry={editingEntry}
            onSaveEntry={handleSaveEntry}
            onAddMedication={handleAddMedication}
            onCancelEdit={
              editingEntry
                ? () => {
                    setEditingEntry(null);
                    setActiveTab('history');
                  }
                : undefined
            }
            onManageContacts={() => setActiveTab('profile')}
          />
        )}

        {activeTab === 'affirmations' && (
          <AffirmationsView
            profile={store.profile}
            entries={store.entries}
            todayAffirmation={store.todayAffirmation}
            favoriteAffirmations={store.favoriteAffirmations}
            loading={affirmationLoading}
            error={affirmationError}
            onGenerate={handleGenerateAffirmation}
            onToggleSaveFavorite={handleToggleSaveFavorite}
            onDeleteFavorite={handleDeleteFavorite}
          />
        )}

        {activeTab === 'history' && (
          <PatternsView
            store={store}
            profile={store.profile}
            entries={store.entries}
            onEditEntry={(entry) => {
              setEditingEntry(entry);
              setActiveTab('log');
            }}
            onDeleteEntry={handleDeleteEntry}
            onImportStore={(imported) => setStore(imported)}
            onNavigateLog={() => setActiveTab('log')}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileSupportView
            profile={store.profile}
            medications={store.medications}
            crisisContacts={store.crisisContacts}
            onUpdateProfile={handleUpdateProfile}
            onAddMedication={handleAddMedication}
            onToggleMedicationActive={handleToggleMedicationActive}
            onDeleteMedication={handleDeleteMedication}
            onAddCrisisContact={handleAddCrisisContact}
            onDeleteCrisisContact={handleDeleteCrisisContact}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-5 theme-transition">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8 text-xs text-[var(--text-muted)]">
          <p>
            Steady Horizon · All personal tracking records remain private on your device.
          </p>
          <p>
            Self-tracking companion only — not a substitute for medical care or emergency services.
          </p>
        </div>
      </footer>

      <QuickLogModal
        open={quickLogOpen}
        onClose={() => setQuickLogOpen(false)}
        medications={store.medications}
        crisisContacts={store.crisisContacts}
        onSaveEntry={handleSaveEntry}
      />
    </div>
  );
}
