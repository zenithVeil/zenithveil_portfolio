import gsap from 'gsap';
import type { MotionConfig, ViewBackgroundConfig } from '../../config';
import type { OpeningPhase, SceneAnimationState } from './types';

export function createInitialSceneState(bg: ViewBackgroundConfig): SceneAnimationState {
  return {
    cameraDistance: bg.effects.cameraDistance,
    ambientOpacity: 0.04,
    vignetteOpacity: bg.effects.vignetteOpacity,
    blurPx: bg.effects.blurPx,
    driftSpeed: 1,
    tiltX: 0.24,
    tiltY: -0.08,
  };
}

export function applySettledSceneState(
  state: SceneAnimationState,
  introBg: ViewBackgroundConfig
): void {
  state.cameraDistance = introBg.effects.cameraDistance;
  state.ambientOpacity = introBg.effects.ambientOpacity;
  state.vignetteOpacity = introBg.effects.vignetteOpacity;
  state.blurPx = introBg.effects.blurPx;
  state.driftSpeed = 0.28;
  state.tiltX = 0.44;
  state.tiltY = 0.04;
}

interface BuildOpeningTimelineOptions {
  state: SceneAnimationState;
  openingBg: ViewBackgroundConfig;
  introBg: ViewBackgroundConfig;
  motion: MotionConfig;
  onPhaseChange: (phase: OpeningPhase) => void;
  onSyncVisuals: (state: SceneAnimationState) => void;
}

/**
 * GSAP timeline for:
 *   1. Full-screen calm opening emergence (`opening`)
 *   2. Gradual dim, gentle soften, and camera recede (`receding`)
 *   3. Settled ambient backdrop ready for interactive 3D parallax (`intro`)
 */
export function buildOpeningTimeline({
  state,
  openingBg,
  introBg,
  motion,
  onPhaseChange,
  onSyncVisuals,
}: BuildOpeningTimelineOptions): gsap.core.Timeline {
  const openSec = Math.max(motion.openingDurationMs / 1000, 0.25);
  const recedeSec = Math.max(motion.recedeDurationMs / 1000, 0.25);

  const tl = gsap.timeline({
    onUpdate: () => onSyncVisuals(state),
  });

  // Reset to calm dark opening state before emerging.
  state.cameraDistance = Math.max(openingBg.effects.cameraDistance - 1.15, 2.2);
  state.ambientOpacity = 0.04;
  state.vignetteOpacity = openingBg.effects.vignetteOpacity * 0.7;
  state.blurPx = 0;
  state.driftSpeed = 1.05;
  state.tiltX = 0.22;
  state.tiltY = -0.06;
  onSyncVisuals(state);

  // Stage 1: Galaxy quietly emerges into full-screen view.
  tl.call(() => onPhaseChange('opening'))
    .to(state, {
      ambientOpacity: openingBg.effects.ambientOpacity,
      cameraDistance: openingBg.effects.cameraDistance,
      vignetteOpacity: openingBg.effects.vignetteOpacity,
      driftSpeed: 0.78,
      duration: openSec * 0.72,
      ease: 'power2.out',
    })
    // Calm breath before receding so the first view registers cleanly.
    .to(state, {
      tiltX: 0.28,
      tiltY: 0.0,
      duration: openSec * 0.28,
      ease: 'sine.inOut',
    })
    // Stage 2: Gradually dim and pull away as the introduction comes into focus.
    .call(() => onPhaseChange('receding'))
    .to(state, {
      cameraDistance: introBg.effects.cameraDistance,
      ambientOpacity: introBg.effects.ambientOpacity,
      vignetteOpacity: introBg.effects.vignetteOpacity,
      blurPx: introBg.effects.blurPx,
      driftSpeed: 0.28,
      tiltX: 0.44,
      tiltY: 0.04,
      duration: recedeSec,
      ease: motion.easePrimary,
    })
    .call(() => onPhaseChange('intro'));

  return tl;
}
