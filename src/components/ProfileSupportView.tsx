import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type {
  CrisisContact,
  CycleTrackingOverride,
  MedicationItem,
  MoodState,
  SexOption,
  ThemePreference,
  UserProfile,
} from '../types/tracker';
import { MOOD_PALETTES, shouldShowCycleTracking } from '../utils/theme';
import { SupportGroundingBanner } from './SupportGroundingBanner';

interface ProfileSupportViewProps {
  profile: UserProfile;
  medications: MedicationItem[];
  crisisContacts: CrisisContact[];
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onAddMedication: (med: Omit<MedicationItem, 'id'>) => void;
  onToggleMedicationActive: (id: string) => void;
  onDeleteMedication: (id: string) => void;
  onAddCrisisContact: (contact: Omit<CrisisContact, 'id'>) => void;
  onDeleteCrisisContact: (id: string) => void;
  onResetAllData: () => void;
}

const MOOD_LIST: MoodState[] = ['neutral', 'depressive', 'low', 'irritable', 'hypomanic', 'mixed'];

export function ProfileSupportView({
  profile,
  medications,
  crisisContacts,
  onUpdateProfile,
  onAddMedication,
  onToggleMedicationActive,
  onDeleteMedication,
  onAddCrisisContact,
  onDeleteCrisisContact,
  onResetAllData,
}: ProfileSupportViewProps) {
  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(profile.age !== null ? String(profile.age) : '');
  const [sex, setSex] = useState<SexOption>(profile.sex);
  const [cycleOverride, setCycleOverride] = useState<CycleTrackingOverride>(
    profile.showCycleTrackingOverride
  );
  const [savedNotice, setSavedNotice] = useState(false);

  // Medication form
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medTime, setMedTime] = useState('08:30');

  // Crisis contact form
  const [contactName, setContactName] = useState('');
  const [contactRole, setContactRole] = useState('');
  const [contactInfo, setContactInfo] = useState('');

  const [confirmClear, setConfirmClear] = useState(false);

  const cycleVisiblePreview = shouldShowCycleTracking({
    ...profile,
    sex,
    showCycleTrackingOverride: cycleOverride,
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAge = age.trim() === '' ? null : Number(age);
    onUpdateProfile({
      name: name.trim(),
      age: parsedAge !== null && !Number.isNaN(parsedAge) && parsedAge > 0 ? parsedAge : null,
      sex,
      showCycleTrackingOverride: cycleOverride,
      onboardingCompleted: true,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleCreateMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;
    onAddMedication({
      name: medName.trim(),
      dosage: medDosage.trim() || 'Prescribed dose',
      scheduledTime: medTime || '08:30',
      active: true,
    });
    setMedName('');
    setMedDosage('');
  };

  const handleCreateContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactInfo.trim()) return;
    onAddCrisisContact({
      name: contactName.trim(),
      role: contactRole.trim() || 'Personal Support',
      contactInfo: contactInfo.trim(),
      notes: '',
    });
    setContactName('');
    setContactRole('');
    setContactInfo('');
  };

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs text-[var(--text-muted)]">Identity, Comfort &amp; Care Network</p>
        <h1 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
          Profile &amp; Support
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your personal details, cycle visibility, mood-linked theme behavior, medications,
          and trusted crisis contacts.
        </p>
      </div>

      {/* Personal Information */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-5">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Personal Identification
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Saved exclusively in your browser’s local storage.
          </p>
        </div>

        <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <label htmlFor="profile-name" className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">Name</span>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-sm min-h-[42px]"
            />
          </label>

          <label htmlFor="profile-age" className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">Age</span>
            <input
              id="profile-age"
              type="number"
              min={13}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Optional"
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular text-sm min-h-[42px]"
            />
          </label>

          <label htmlFor="profile-sex" className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">Sex</span>
            <select
              id="profile-sex"
              value={sex}
              onChange={(e) => setSex(e.target.value as SexOption)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm min-h-[42px]"
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="intersex_other">Intersex / Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          </label>

          <label htmlFor="profile-cycle-override" className="block">
            <span className="block text-xs font-medium text-[var(--text-primary)]">
              Cycle Module Visibility
            </span>
            <select
              id="profile-cycle-override"
              value={cycleOverride}
              onChange={(e) => setCycleOverride(e.target.value as CycleTrackingOverride)}
              className="mt-1.5 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm min-h-[42px]"
            >
              <option value="auto">Automatic (based on sex)</option>
              <option value="show">Always show cycle tracking</option>
              <option value="hide">Always hide cycle tracking</option>
            </select>
          </label>

          <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs text-[var(--text-muted)]">
              Menstrual cycle tracking is currently{' '}
              <strong className="text-[var(--text-primary)]">
                {cycleVisiblePreview ? 'shown' : 'hidden'}
              </strong>{' '}
              in your daily log.
            </p>
            <div className="flex items-center gap-3">
              {savedNotice && (
                <span role="status" className="text-xs font-medium text-[var(--accent-ink)]">
                  Saved
                </span>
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

      {/* Dynamic Mood Theme Controls */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Mood-Linked Theme Comfort
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Steady Horizon gently shifts its surface and accent tones to match your latest mood, or
            you can lock the calm neutral palette.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['auto', 'Auto-Adapt to Latest Mood'],
              ['locked_neutral', 'Lock Calm Neutral Palette'],
              ['preview', 'Preview a Mood Palette'],
            ] as Array<[ThemePreference, string]>
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => onUpdateProfile({ themeMode: mode })}
              className={`rounded-lg border px-4 py-2 text-xs font-medium min-h-[40px] transition-colors ${
                profile.themeMode === mode
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)]'
                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {profile.themeMode === 'preview' && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 pt-2">
            {MOOD_LIST.map((m) => {
              const p = MOOD_PALETTES[m];
              const active = profile.previewMood === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => onUpdateProfile({ previewMood: m })}
                  className={`rounded-lg border p-3 text-left text-xs min-h-[44px] ${
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-ink)] font-semibold'
                      : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]'
                  }`}
                >
                  <div>{p.shortLabel}</div>
                  <div className="mt-0.5 text-[11px] opacity-75">{p.paletteName}</div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Medication Regimen */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Prescribed Medication List
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Active medications appear automatically in your daily Log Entry checklist.
          </p>
        </div>

        {medications.length > 0 ? (
          <div className="divide-y divide-[var(--border-subtle)]">
            {medications.map((med) => (
              <div
                key={med.id}
                className="py-3 first:pt-0 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <span className="text-sm font-semibold text-[var(--text-primary)]">{med.name}</span>
                  <span className="ml-2 font-mono-tabular text-xs text-[var(--text-secondary)]">
                    {med.dosage} · {med.scheduledTime}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleMedicationActive(med.id)}
                    className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] min-h-[36px]"
                  >
                    {med.active ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteMedication(med.id)}
                    aria-label={`Remove medication ${med.name}`}
                    className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] min-h-[36px] min-w-[36px]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--text-secondary)]">No medications configured yet.</p>
        )}

        <form onSubmit={handleCreateMedication} className="flex flex-wrap items-end gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <label className="block flex-1 min-w-[160px]">
            <span className="block text-xs text-[var(--text-muted)]">Medication Name</span>
            <input
              type="text"
              value={medName}
              onChange={(e) => setMedName(e.target.value)}
              placeholder="e.g., Lamotrigine"
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[40px]"
            />
          </label>
          <label className="block w-32">
            <span className="block text-xs text-[var(--text-muted)]">Dosage</span>
            <input
              type="text"
              value={medDosage}
              onChange={(e) => setMedDosage(e.target.value)}
              placeholder="e.g., 150 mg"
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[40px]"
            />
          </label>
          <label className="block w-32">
            <span className="block text-xs text-[var(--text-muted)]">Scheduled Time</span>
            <input
              type="time"
              value={medTime}
              onChange={(e) => setMedTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 font-mono-tabular text-xs min-h-[40px]"
            />
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] min-h-[40px]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Medication</span>
          </button>
        </form>
      </section>

      {/* Editable Support & Crisis Contacts */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-5">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Personal &amp; Local Crisis Support Contacts
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Add your therapist, psychiatrist, trusted friend, or regional crisis line so they
            appear immediately inside the Support &amp; Grounding Banner.
          </p>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {crisisContacts.map((contact) => (
            <div
              key={contact.id}
              className="py-3 first:pt-0 flex items-start justify-between gap-4"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{contact.name}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {contact.role} ·{' '}
                  <span className="font-mono-tabular font-medium">{contact.contactInfo}</span>
                </p>
              </div>
              {!contact.isSystemDefault && (
                <button
                  type="button"
                  onClick={() => onDeleteCrisisContact(contact.id)}
                  aria-label={`Remove contact ${contact.name}`}
                  className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] min-h-[36px] min-w-[36px]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleCreateContact} className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[var(--border-subtle)] items-end">
          <label className="block">
            <span className="block text-xs text-[var(--text-muted)]">Contact Name</span>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="e.g., Dr. Elena Vance or Sam"
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[40px]"
            />
          </label>
          <label className="block">
            <span className="block text-xs text-[var(--text-muted)]">Role</span>
            <input
              type="text"
              value={contactRole}
              onChange={(e) => setContactRole(e.target.value)}
              placeholder="e.g., Psychiatrist, Trusted Friend"
              className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[40px]"
            />
          </label>
          <div className="flex items-end gap-2">
            <label className="block flex-1">
              <span className="block text-xs text-[var(--text-muted)]">Phone or Channel</span>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Phone number or text line"
                className="mt-1 w-full rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs min-h-[40px]"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white hover:bg-[var(--accent-hover)] min-h-[40px] whitespace-nowrap"
            >
              Add Contact
            </button>
          </div>
        </form>
      </section>

      {/* Always-reachable Grounding Toolkit */}
      <SupportGroundingBanner
        reasonText="Your grounding and crisis toolkit is always available here whenever you need a calm anchor."
        contacts={crisisContacts}
      />

      {/* Privacy & Medical Disclaimer + Clear Local Data */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7 space-y-4">
        <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
          Data Privacy &amp; Care Notice
        </h2>
        <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
          All profile details, daily logs, medications, and saved affirmations in{' '}
          <strong>Steady Horizon</strong> are stored locally on your device so you retain full
          ownership and privacy. When you click “Generate Affirmation”, only the current context
          summary is sent to generate your reflection and is never retained by Steady Horizon on a
          remote database. Steady Horizon is a personal self-tracking companion and is{' '}
          <strong>not a substitute for professional medical care or emergency services</strong>.
        </p>

        <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] min-h-[40px]"
            >
              Clear All Local Data
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-[var(--text-primary)]">
                Erase all local entries and profile data?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetAllData();
                  setConfirmClear(false);
                }}
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-medium text-white min-h-[38px]"
              >
                Confirm Erase
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium min-h-[38px]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
