import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_THEME,
  OPENING_PLACEHOLDERS,
  prefersReducedMotion,
  resolveMotionConfig,
  resolveViewBackground,
} from '../../config';
import { IntroOverlay } from './IntroOverlay';
import { OpeningStageHost } from './OpeningStageHost';
import {
  applySettledSceneState,
  buildOpeningTimeline,
  createInitialSceneState,
} from './openingTimeline';
import type { OpeningExperienceProps, OpeningPhase, SceneAnimationState } from './types';
import { useParallaxMotion } from './useParallaxMotion';

const SESSION_KEY = 'zenith-opening-seen';

/**
 * Independent, replaceable opening view experience.
 *
 * Initial flow:
 *   1. Full-screen calm initial galaxy opening (`opening`)
 *   2. Gradual dim, gentle soften, and camera recede (`receding`)
 *   3. Editable placeholder Introduction with subtle 3D mouse parallax (`intro`)
 *
 * Built so visual direction, background adapters, colors, effects, and motion
 * timings can all be swapped or refined cleanly before building later phases.
 */
export function OpeningExperience({
  placeholders: placeholderOverrides,
  motionOverrides,
  openingBackgroundOverrides,
  introBackgroundOverrides,
  onReady,
  onContinue,
  alwaysPlayOpening = true,
}: OpeningExperienceProps) {
  const placeholders = useMemo(
    () => ({ ...OPENING_PLACEHOLDERS, ...placeholderOverrides }),
    [placeholderOverrides]
  );

  const motionConfig = useMemo(
    () => resolveMotionConfig(motionOverrides),
    [motionOverrides]
  );

  const openingBg = useMemo(
    () => resolveViewBackground('opening', openingBackgroundOverrides),
    [openingBackgroundOverrides]
  );

  const introBg = useMemo(
    () => resolveViewBackground('intro', introBackgroundOverrides),
    [introBackgroundOverrides]
  );

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    motionConfig.respectReducedMotion ? prefersReducedMotion() : false
  );

  useEffect(() => {
    if (!motionConfig.respectReducedMotion) {
      setReducedMotion(false);
      return;
    }
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    setReducedMotion(mq.matches);
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [motionConfig.respectReducedMotion]);

  const [replayCount, setReplayCount] = useState(0);
  const [phase, setPhase] = useState<OpeningPhase>(() => {
    if (motionConfig.respectReducedMotion && prefersReducedMotion()) {
      return 'intro';
    }
    if (!alwaysPlayOpening && typeof window !== 'undefined') {
      try {
        if (window.sessionStorage.getItem(SESSION_KEY) === '1') {
          return 'intro';
        }
      } catch {
        // Ignore storage restrictions
      }
    }
    return 'opening';
  });

  const sceneStateRef = useRef<SceneAnimationState>(createInitialSceneState(openingBg));
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const stageWrapperRef = useRef<HTMLDivElement>(null);
  const vignetteRef = useRef<HTMLDivElement>(null);
  const frameLayerRef = useRef<HTMLDivElement>(null);
  const contentLayerRef = useRef<HTMLDivElement>(null);
  const metaLayerRef = useRef<HTMLDivElement>(null);

  const syncVisuals = useCallback((state: SceneAnimationState) => {
    if (stageWrapperRef.current) {
      const blur = Math.max(0, state.blurPx);
      stageWrapperRef.current.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : 'none';
    }
    if (vignetteRef.current) {
      vignetteRef.current.style.opacity = state.vignetteOpacity.toFixed(3);
    }
  }, []);

  const handleParallaxFrame = useCallback(
    ({ x, y }: { x: number; y: number }) => {
      if (reducedMotion || !introBg.effects.enableParallax) {
        if (frameLayerRef.current) frameLayerRef.current.style.transform = 'none';
        if (contentLayerRef.current) contentLayerRef.current.style.transform = 'none';
        if (metaLayerRef.current) metaLayerRef.current.style.transform = 'none';
        return;
      }

      const scale = motionConfig.parallaxStrength * 260;

      // Subtle multi-plane depth shift (smoothly damped inside useParallaxMotion)
      if (frameLayerRef.current) {
        frameLayerRef.current.style.transform = `translate3d(${(-x * scale * 0.45).toFixed(2)}px, ${(-y * scale * 0.35).toFixed(2)}px, 0)`;
      }
      if (contentLayerRef.current) {
        contentLayerRef.current.style.transform = `perspective(1200px) rotateX(${(-y * 1.9).toFixed(2)}deg) rotateY(${(x * 2.2).toFixed(2)}deg) translate3d(${(x * scale * 0.72).toFixed(2)}px, ${(y * scale * 0.56).toFixed(2)}px, 0)`;
      }
      if (metaLayerRef.current) {
        metaLayerRef.current.style.transform = `translate3d(${(x * scale * 0.25).toFixed(2)}px, ${(y * scale * 0.18).toFixed(2)}px, 0)`;
      }
    },
    [reducedMotion, introBg.effects.enableParallax, motionConfig.parallaxStrength]
  );

  const parallaxRef = useParallaxMotion({
    enabled: !reducedMotion && introBg.effects.enableParallax,
    damping: motionConfig.parallaxDamping,
    onFrame: handleParallaxFrame,
  });

  useEffect(() => {
    timelineRef.current?.kill();
    timelineRef.current = null;

    if (reducedMotion) {
      applySettledSceneState(sceneStateRef.current, introBg);
      syncVisuals(sceneStateRef.current);
      setPhase('intro');
      onReady?.();
      return;
    }

    const tl = buildOpeningTimeline({
      state: sceneStateRef.current,
      openingBg,
      introBg,
      motion: motionConfig,
      onPhaseChange: (nextPhase) => {
        setPhase(nextPhase);
        if (nextPhase === 'intro') {
          if (!alwaysPlayOpening && typeof window !== 'undefined') {
            try {
              window.sessionStorage.setItem(SESSION_KEY, '1');
            } catch {
              // Ignore storage restrictions
            }
          }
          onReady?.();
        }
      },
      onSyncVisuals: syncVisuals,
    });

    timelineRef.current = tl;
    return () => {
      tl.kill();
    };
  }, [replayCount, reducedMotion, openingBg, introBg, motionConfig, syncVisuals, onReady, alwaysPlayOpening]);

  const handleSkip = useCallback(() => {
    timelineRef.current?.kill();
    timelineRef.current = null;
    applySettledSceneState(sceneStateRef.current, introBg);
    syncVisuals(sceneStateRef.current);
    setPhase('intro');
    onReady?.();
  }, [introBg, syncVisuals, onReady]);

  const handleReplay = useCallback(() => {
    if (reducedMotion) {
      return;
    }
    setPhase('opening');
    setReplayCount((count) => count + 1);
  }, [reducedMotion]);

  const activeBackground = phase === 'opening' ? openingBg : introBg;

  return (
    <main
      className="relative min-h-screen w-full overflow-hidden"
      style={{ backgroundColor: 'var(--bg-base)', color: 'var(--ink-primary)' }}
      data-opening-phase={phase}
    >
      <span className="sr-only" aria-live="polite">
        {phase === 'intro' ? `${placeholders.displayName} — ${placeholders.headline}` : 'Opening view playing'}
      </span>

      <OpeningStageHost
        stageWrapperRef={stageWrapperRef}
        vignetteRef={vignetteRef}
        background={activeBackground}
        sceneStateRef={sceneStateRef}
        parallaxRef={parallaxRef}
        motion={motionConfig}
        accentColor={DEFAULT_THEME.colors.accentPrimary}
        baseColor={DEFAULT_THEME.colors.bgBase}
        reducedMotion={reducedMotion}
      />

      <IntroOverlay
        phase={phase}
        placeholders={placeholders}
        motionConfig={motionConfig}
        reducedMotion={reducedMotion}
        frameLayerRef={frameLayerRef}
        contentLayerRef={contentLayerRef}
        metaLayerRef={metaLayerRef}
        onSkip={handleSkip}
        onReplay={handleReplay}
        onContinue={onContinue}
      />
    </main>
  );
}
