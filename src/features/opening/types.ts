import type { MotionConfig, OpeningPlaceholders, ViewBackgroundConfig } from '../../config';

export type OpeningPhase = 'opening' | 'receding' | 'intro';

/**
 * Mutable animation state tweened by GSAP at 60fps without triggering
 * per-frame React re-renders. Read directly inside R3F `useFrame` and
 * synchronized to lightweight overlay layer styles.
 */
export interface SceneAnimationState {
  cameraDistance: number;
  ambientOpacity: number;
  vignetteOpacity: number;
  blurPx: number;
  driftSpeed: number;
  tiltX: number;
  tiltY: number;
}

export interface ParallaxState {
  /** Current smoothly damped normalized pointer X in [-1, 1] */
  x: number;
  /** Current smoothly damped normalized pointer Y in [-1, 1] */
  y: number;
}

export interface OpeningAdapterProps {
  background: ViewBackgroundConfig;
  sceneStateRef: React.MutableRefObject<SceneAnimationState>;
  parallaxRef: React.MutableRefObject<ParallaxState>;
  motion: MotionConfig;
  accentColor: string;
  baseColor: string;
  reducedMotion: boolean;
}

export interface OpeningExperienceProps {
  placeholders?: Partial<OpeningPlaceholders>;
  motionOverrides?: Partial<MotionConfig>;
  openingBackgroundOverrides?: Partial<ViewBackgroundConfig>;
  introBackgroundOverrides?: Partial<ViewBackgroundConfig>;
  /** Called once the opening settles on the introduction view. */
  onReady?: () => void;
  /** Optional seam for Phase 2 navigation once approved after the review gate. */
  onContinue?: () => void;
  /** Force skipping session memory (default true during Phase 1 design review). */
  alwaysPlayOpening?: boolean;
}
