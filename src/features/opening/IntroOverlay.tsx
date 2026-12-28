import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';
import type { MotionConfig, OpeningPlaceholders } from '../../config';
import type { OpeningPhase } from './types';

interface IntroOverlayProps {
  phase: OpeningPhase;
  placeholders: OpeningPlaceholders;
  motionConfig: MotionConfig;
  reducedMotion: boolean;
  frameLayerRef: React.RefObject<HTMLDivElement | null>;
  contentLayerRef: React.RefObject<HTMLDivElement | null>;
  metaLayerRef: React.RefObject<HTMLDivElement | null>;
  onSkip: () => void;
  onReplay: () => void;
  onContinue?: () => void;
}

/**
 * Editable placeholder introduction layered above the receding opening stage.
 * Three subtle depth planes (frame, content, meta) respond smoothly to mouse
 * parallax via refs mutated in requestAnimationFrame — zero React re-renders.
 */
export function IntroOverlay({
  phase,
  placeholders,
  motionConfig,
  reducedMotion,
  frameLayerRef,
  contentLayerRef,
  metaLayerRef,
  onSkip,
  onReplay,
  onContinue,
}: IntroOverlayProps) {
  const isVisible = phase === 'receding' || phase === 'intro';
  const isSettled = phase === 'intro';
  const revealDuration = reducedMotion ? 0 : Math.max(motionConfig.recedeDurationMs / 1000, 0.6) * 0.82;
  const revealDelay = reducedMotion ? 0 : Math.min(motionConfig.introRevealDelayMs / 1000, 0.8);

  return (
    <div className="relative z-10 flex min-h-screen w-full flex-col items-center justify-between px-6 py-8 sm:px-10 sm:py-10">
      {/* Top minimal control bar */}
      <header className="flex w-full max-w-5xl items-center justify-between">
        <span
          className="text-[11px] uppercase tracking-[0.22em]"
          style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
        >
          zenith-portfolio
        </span>

        <div className="flex items-center gap-4">
          {!isSettled && (
            <button
              type="button"
              onClick={onSkip}
              className="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs tracking-wide transition-colors hover:border-[color:var(--border-strong)] hover:text-[color:var(--ink-primary)]"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--ink-secondary)',
              }}
            >
              {placeholders.skipLabel}
            </button>
          )}
        </div>
      </header>

      {/* Center focal introduction with subtle multi-depth 3D parallax planes */}
      <div className="relative flex w-full max-w-3xl flex-1 items-center justify-center py-12">
        {/* Background depth hairline frame (slowest shift) */}
        <div
          ref={frameLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 inset-y-8 rounded-2xl border opacity-0 sm:inset-x-8 sm:inset-y-10"
          style={{
            borderColor: 'var(--border-subtle)',
            background: 'linear-gradient(180deg, var(--bg-subtle) 0%, transparent 100%)',
            opacity: isVisible ? 0.55 : 0,
            transition: reducedMotion ? 'none' : 'opacity 1.1s ease',
          }}
        />

        {/* Primary introduction content plane (mid shift) */}
        <motion.section
          ref={contentLayerRef}
          aria-label="Introduction"
          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18, filter: 'blur(6px)' }}
          animate={
            isVisible
              ? { opacity: 1, y: 0, filter: 'blur(0px)' }
              : { opacity: 0, y: 18, filter: 'blur(6px)' }
          }
          transition={{
            duration: revealDuration,
            delay: isVisible ? revealDelay : 0,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative px-4 text-center sm:px-8"
          style={{ pointerEvents: isVisible ? 'auto' : 'none' }}
        >
          <p
            className="text-[11px] uppercase tracking-[0.26em] sm:text-xs"
            style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
          >
            {placeholders.eyebrow}
          </p>

          <h1
            className="mt-5 text-4xl font-medium tracking-[-0.03em] sm:text-6xl md:text-7xl"
            style={{
              color: 'var(--ink-primary)',
              fontFamily: 'var(--font-display)',
            }}
          >
            {placeholders.displayName}
          </h1>

          <p
            className="mt-4 text-base font-normal tracking-tight sm:text-xl"
            style={{ color: 'var(--accent-primary)' }}
          >
            {placeholders.headline}
          </p>

          <p
            className="mx-auto mt-6 max-w-xl text-sm leading-relaxed sm:text-[15px]"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {placeholders.summary}
          </p>

          {onContinue && isSettled && (
            <div className="mt-9">
              <button
                type="button"
                onClick={onContinue}
                className="cursor-pointer rounded-full border px-6 py-2.5 text-sm transition-colors hover:border-[color:var(--border-strong)] hover:bg-[color:var(--accent-soft)]"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--ink-primary)',
                }}
              >
                Explore
              </button>
            </div>
          )}
        </motion.section>
      </div>

      {/* Bottom subtle status / replay control plane (fastest delicate shift) */}
      <footer
        ref={metaLayerRef}
        className="flex w-full max-w-5xl flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left"
        style={{
          opacity: isSettled ? 1 : 0,
          transition: reducedMotion ? 'none' : 'opacity 0.8s ease',
        }}
      >
        <p
          className="text-[11px] tracking-wide"
          style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
        >
          {placeholders.statusNote}
        </p>

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] tracking-wide transition-colors hover:border-[color:var(--border-strong)] hover:text-[color:var(--ink-primary)]"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--ink-secondary)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>{placeholders.replayLabel}</span>
        </button>
      </footer>
    </div>
  );
}
