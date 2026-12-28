import { z } from 'zod';

/**
 * Per-view pluggable background registry.
 *
 * IMPORTANT: The galaxy preset is ONLY the initial direction for the opening
 * view. Non-opening views deliberately default to `minimal-dark` so the rest
 * of the portfolio makes zero assumption about using a galaxy background.
 */
export const backgroundPresetIdSchema = z.enum([
  'opening-initial-galaxy',
  'minimal-dark',
  'custom-image',
  'custom-shader',
  'video-loop',
  'none',
]);

export const parallaxLayerSchema = z.object({
  id: z.string().min(1),
  depth: z.number().min(0).max(1),
  opacity: z.number().min(0).max(1),
  src: z.string().min(1).optional(),
  scale: z.number().min(0.5).max(3).optional(),
});

export const visualEffectOptionsSchema = z.object({
  enableParallax: z.boolean(),
  vignetteOpacity: z.number().min(0).max(1),
  blurPx: z.number().min(0).max(24),
  ambientOpacity: z.number().min(0).max(1),
  particleDensity: z.number().min(0).max(1),
  cameraDistance: z.number().min(1).max(20),
});

export const viewBackgroundConfigSchema = z.object({
  preset: backgroundPresetIdSchema,
  effects: visualEffectOptionsSchema,
  layers: z.array(parallaxLayerSchema).optional(),
  staticFallbackSrc: z.string().min(1).optional(),
});

export type BackgroundPresetId = z.infer<typeof backgroundPresetIdSchema>;
export type ParallaxLayerConfig = z.infer<typeof parallaxLayerSchema>;
export type VisualEffectOptions = z.infer<typeof visualEffectOptionsSchema>;
export type ViewBackgroundConfig = z.infer<typeof viewBackgroundConfigSchema>;

export const VIEW_BACKGROUNDS: Record<string, ViewBackgroundConfig> = {
  opening: {
    preset: 'opening-initial-galaxy',
    effects: {
      enableParallax: true,
      vignetteOpacity: 0.42,
      blurPx: 0,
      ambientOpacity: 0.96,
      particleDensity: 0.72,
      cameraDistance: 4.8,
    },
    layers: [
      { id: 'far-field', depth: 0.16, opacity: 0.55 },
      { id: 'mid-band', depth: 0.42, opacity: 0.78 },
      { id: 'near-dust', depth: 0.74, opacity: 0.42 },
    ],
  },
  intro: {
    preset: 'opening-initial-galaxy',
    effects: {
      enableParallax: true,
      vignetteOpacity: 0.62,
      blurPx: 1.5,
      ambientOpacity: 0.44,
      particleDensity: 0.72,
      cameraDistance: 7.4,
    },
    layers: [
      { id: 'far-field', depth: 0.16, opacity: 0.35 },
      { id: 'mid-band', depth: 0.42, opacity: 0.42 },
      { id: 'near-dust', depth: 0.74, opacity: 0.24 },
    ],
  },
  default: {
    preset: 'minimal-dark',
    effects: {
      enableParallax: false,
      vignetteOpacity: 0,
      blurPx: 0,
      ambientOpacity: 0,
      particleDensity: 0,
      cameraDistance: 6,
    },
  },
};

export function resolveViewBackground(
  viewKey: string,
  overrides?: Partial<ViewBackgroundConfig>
): ViewBackgroundConfig {
  const base = VIEW_BACKGROUNDS[viewKey] ?? VIEW_BACKGROUNDS.default;
  return viewBackgroundConfigSchema.parse({
    ...base,
    ...overrides,
    effects: {
      ...base.effects,
      ...overrides?.effects,
    },
  });
}
