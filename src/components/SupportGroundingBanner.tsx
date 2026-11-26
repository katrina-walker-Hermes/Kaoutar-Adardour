import { HeartHandshake, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CrisisContact } from '../types/tracker';

interface SupportGroundingBannerProps {
  reasonText: string;
  contacts: CrisisContact[];
  onManageContacts?: () => void;
  compact?: boolean;
}

const GROUNDING_STEPS = [
  { count: '5', prompt: 'things you can see right where you are' },
  { count: '4', prompt: 'things you can physically feel (chair, fabric, feet on floor)' },
  { count: '3', prompt: 'quiet sounds you can hear right now' },
  { count: '2', prompt: 'scents or temperatures in the air around you' },
  { count: '1', prompt: 'small thing that feels safe or steady in this room' },
];

export function SupportGroundingBanner({
  reasonText,
  contacts,
  onManageContacts,
  compact = false,
}: SupportGroundingBannerProps) {
  const [breathingActive, setBreathingActive] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [checkedSteps, setCheckedSteps] = useState<string[]>([]);

  useEffect(() => {
    if (!breathingActive) return;
    const timer = window.setInterval(() => {
      setSecondsElapsed((prev) => (prev + 1) % 14);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [breathingActive]);

  const breathingPhase =
    secondsElapsed < 4
      ? `Breathe in slowly (${4 - secondsElapsed}s)`
      : secondsElapsed < 8
        ? `Hold softly (${8 - secondsElapsed}s)`
        : `Exhale steadily (${14 - secondsElapsed}s)`;

  const toggleStep = (count: string) => {
    setCheckedSteps((prev) =>
      prev.includes(count) ? prev.filter((item) => item !== count) : [...prev, count]
    );
  };

  return (
    <section
      aria-label="Support and Grounding Resources"
      className="rounded-xl border border-[var(--support-border)] bg-[var(--support-bg)] p-5 sm:p-6 text-[var(--support-ink)] theme-transition"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3 max-w-2xl">
          <HeartHandshake className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-base sm:text-lg font-semibold">
              Support &amp; Grounding Space
            </h2>
            <p className="mt-1 text-sm leading-relaxed opacity-90">{reasonText}</p>
          </div>
        </div>
        {onManageContacts && (
          <button
            type="button"
            onClick={onManageContacts}
            className="self-start rounded-lg border border-[var(--support-border)] bg-white/75 px-3.5 py-2 text-xs font-medium text-[var(--support-ink)] hover:bg-white transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            Edit Support Contacts
          </button>
        )}
      </div>

      <div className={`mt-5 grid grid-cols-1 ${compact ? 'lg:grid-cols-2' : 'lg:grid-cols-3'} gap-5`}>
        {/* Paced Breathing */}
        <div className="rounded-lg border border-[var(--support-border)] bg-white/80 p-4">
          <p className="text-xs font-medium opacity-75">4-4-6 Paced Breathing</p>
          <p className="mt-2 font-display text-base font-semibold">
            {breathingActive ? breathingPhase : 'Settle your nervous system for one minute'}
          </p>
          <p className="mt-1 text-xs leading-relaxed opacity-80">
            Longer exhales signal safety to the body when thoughts race or feel heavy.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setBreathingActive((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--support-ink)] px-3.5 py-2 text-xs font-medium text-white hover:opacity-90 transition-opacity min-h-[40px]"
            >
              {breathingActive ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start Pacing</span>
                </>
              )}
            </button>
            {breathingActive || secondsElapsed > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setBreathingActive(false);
                  setSecondsElapsed(0);
                }}
                aria-label="Reset breathing guide"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--support-border)] px-3 py-2 text-xs font-medium hover:bg-white min-h-[40px]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* 5-4-3-2-1 Sensory Grounding */}
        {!compact && (
          <div className="rounded-lg border border-[var(--support-border)] bg-white/80 p-4">
            <p className="text-xs font-medium opacity-75">5-4-3-2-1 Sensory Anchor</p>
            <ul className="mt-2 space-y-1.5">
              {GROUNDING_STEPS.map((step) => {
                const checked = checkedSteps.includes(step.count);
                return (
                  <li key={step.count}>
                    <label className="flex items-start gap-2 text-xs cursor-pointer leading-snug">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleStep(step.count)}
                        className="mt-0.5 h-4 w-4 rounded border-[var(--support-border)] accent-[var(--support-ink)]"
                      />
                      <span className={checked ? 'line-through opacity-60' : ''}>
                        <strong className="font-mono-tabular">{step.count}</strong> {step.prompt}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Crisis & Personal Contacts */}
        <div className="rounded-lg border border-[var(--support-border)] bg-white/80 p-4">
          <p className="text-xs font-medium opacity-75">Personal &amp; Crisis Support Contacts</p>
          <ul className="mt-2 space-y-2.5 divide-y divide-[var(--support-border)]/60">
            {contacts.slice(0, 4).map((contact) => (
              <li key={contact.id} className="pt-2 first:pt-0 text-xs">
                <div className="font-semibold text-[var(--support-ink)]">{contact.name}</div>
                <div className="opacity-80">
                  {contact.role} · <span className="font-mono-tabular font-medium">{contact.contactInfo}</span>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] leading-relaxed opacity-75">
            If you are in immediate physical danger, please contact your local emergency services or
            go to the nearest emergency room.
          </p>
        </div>
      </div>
    </section>
  );
}
