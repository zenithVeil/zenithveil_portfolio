import { Component, Suspense, type ReactNode } from 'react';
import {
  LazyInitialGalaxyAdapter,
  StaticFallbackAdapter,
  shouldUseInteractiveGalaxy,
} from './adapters';
import type { OpeningAdapterProps } from './types';

interface ErrorBoundaryState {
  hasError: boolean;
}

class StageErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface OpeningStageHostProps extends OpeningAdapterProps {
  stageWrapperRef: React.RefObject<HTMLDivElement | null>;
  vignetteRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Resolves the active replaceable background adapter with error boundary,
 * Suspense, WebGL detection, and reduced-motion static fallback.
 */
export function OpeningStageHost({
  stageWrapperRef,
  vignetteRef,
  ...adapterProps
}: OpeningStageHostProps) {
  const useInteractive = shouldUseInteractiveGalaxy(
    adapterProps.background.preset,
    adapterProps.reducedMotion
  );

  const fallback = <StaticFallbackAdapter background={adapterProps.background} />;

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden"
      style={{ backgroundColor: 'var(--bg-base)' }}
      aria-hidden="true"
    >
      <div
        ref={stageWrapperRef}
        className="h-full w-full will-change-[filter,opacity]"
        style={{ transition: 'none' }}
      >
        {useInteractive ? (
          <StageErrorBoundary fallback={fallback}>
            <Suspense fallback={fallback}>
              <LazyInitialGalaxyAdapter {...adapterProps} />
            </Suspense>
          </StageErrorBoundary>
        ) : (
          fallback
        )}
      </div>

      {/* Subtle configurable vignette — improves legibility as intro comes into focus */}
      <div
        ref={vignetteRef}
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 70% at 50% 50%, transparent 18%, var(--bg-base) 96%)',
          opacity: adapterProps.background.effects.vignetteOpacity,
        }}
      />
    </div>
  );
}
