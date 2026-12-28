import { z } from 'zod';

/**
 * Centralized animation, opening choreography, parallax, and transition config.
 * Every timing, easing curve, and intensity value can be tuned or replaced here.
 */
export const pageTransitionPresetSchema = z.enum(['fade', 'drift', 'scale-fade', 'none']);

export const motionConfigSchema = z.object({
  openingDurationMs: z.number().min(0).max(12000),
  recedeDurationMs: z.number().min(0).max(6000),
  introRevealDelayMs: z.number().min(0).max(6000),
  easePrimary: z.string().min(1),
  parallaxStrength: z.number().min(0).max(0.25),
  parallaxDamping: z.number().min(0.01).max(0.5),
  pageTransitionPreset: pageTransitionPresetSchema,
  pageTransitionDurationMs: z.number().min(0).max(2000),
  respectReducedMotion: z.boolean(),
});

export type PageTransitionPreset = z.infer<typeof pageTransitionPresetSchema>;
export type MotionConfig = z.infer<typeof motionConfigSchema>;

export const DEFAULT_MOTION_CONFIG: MotionConfig = {
  openingDurationMs: 2400,
  recedeDurationMs: 1800,
  introRevealDelayMs: 450,
  easePrimary: 'power3.inOut',
  parallaxStrength: 0.045,
  parallaxDamping: 0.06,
  pageTransitionPreset: 'fade',
  pageTransitionDurationMs: 450,
  respectReducedMotion: true,
};

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function resolveMotionConfig(overrides?: Partial<MotionConfig>): MotionConfig {
  return motionConfigSchema.parse({
    ...DEFAULT_MOTION_CONFIG,
    ...overrides,
  });
}
