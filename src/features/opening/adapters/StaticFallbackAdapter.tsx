import type { OpeningAdapterProps } from '../types';

/**
 * Calm CSS depth fallback for reduced motion, unavailable WebGL, or neutral
 * `minimal-dark` / `none` background presets. Uses semantic theme tokens only.
 */
export function StaticFallbackAdapter({ background }: Pick<OpeningAdapterProps, 'background'>) {
  const showAmbient = background.preset !== 'none' && background.preset !== 'minimal-dark';

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      aria-hidden="true"
      data-testid="opening-static-fallback-adapter"
      style={{ backgroundColor: 'var(--bg-base)' }}
    >
      {showAmbient && (
        <>
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 68% 46% at 50% 48%, var(--accent-soft) 0%, transparent 72%)',
              opacity: 0.65,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 22% 30%, rgba(226, 232, 240, 0.04) 0%, transparent 38%), radial-gradient(circle at 78% 68%, rgba(184, 199, 224, 0.04) 0%, transparent 42%)',
            }}
          />
        </>
      )}
    </div>
  );
}
