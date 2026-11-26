import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';

interface PrefaceCardProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const BANNER_IMAGE_PATH = '/src/assets/images/steady_horizon_banner_1795689972744.jpg';

export function PrefaceCard({ collapsed, onToggleCollapse }: PrefaceCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      aria-labelledby="preface-heading"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden theme-transition"
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-7 border-b border-[var(--border-subtle)]">
        <div>
          <p className="text-xs text-[var(--text-muted)]">
            About Steady Horizon
          </p>
          <h2
            id="preface-heading"
            className="font-display text-lg font-semibold text-[var(--text-primary)]"
          >
            A Quiet Anchor for Every Season
          </h2>
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-expanded={!collapsed}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <span>{collapsed ? 'Read Preface' : 'Minimize'}</span>
          {collapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
        </button>
      </div>

      {!collapsed && (
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-center">
            <blockquote className="preface-typography text-[17px] sm:text-[18px] leading-[1.7] text-[var(--text-primary)] space-y-4">
              <p className="font-semibold text-[var(--accent-ink)]">
                “You cannot stop the waves, but you can learn to surf.” — Jon Kabat-Zinn
              </p>
              <p className="text-[var(--text-secondary)]">
                Every wave has a rhythm, and every season leaves a trace worth understanding. Steady
                Horizon was created to honor the full picture of living with Bipolar Disorder Type
                2—not just the highs and lows on the surface, but the quiet shifts in energy, the
                body’s subtle signals, the weight of unexpected shocks, and the small daily choices
                that anchor you. Here, there is no judgment and no pressure to be anything other
                than honest. Track what matters, notice your patterns gently, and meet yourself
                where you are today with patience, clarity, and care.
              </p>
            </blockquote>
          </div>

          <div className="lg:col-span-5 relative min-h-[200px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] bg-[var(--bg-muted)]">
            {!imageError ? (
              <img
                src={BANNER_IMAGE_PATH}
                alt="Soft watercolor coastal horizon with gentle sage botanicals and calm ocean waves"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                aria-label="Calm horizon illustration"
                className="flex h-full min-h-[200px] w-full flex-col items-center justify-center bg-gradient-to-br from-[var(--accent-soft)] via-[var(--bg-muted)] to-[var(--bg-surface)] p-6 text-center"
              >
                <svg
                  viewBox="0 0 240 120"
                  className="h-24 w-48 text-[var(--accent)] opacity-70"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M10 72 Q 60 56, 120 72 T 230 72"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M10 86 Q 70 72, 130 86 T 230 86"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    opacity="0.6"
                  />
                  <circle cx="176" cy="36" r="14" stroke="currentColor" strokeWidth="1.5" opacity="0.5" />
                </svg>
                <p className="mt-2 text-xs text-[var(--text-muted)]">
                  Steady Horizon · Gentle daily awareness
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
