import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { OpeningExperience, shouldUseInteractiveGalaxy, supportsWebGL } from '../features/opening';

function mockMatchMedia(reducedMotion: boolean, coarsePointer = false) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches:
        (query.includes('prefers-reduced-motion') && reducedMotion) ||
        (query.includes('pointer: coarse') && coarsePointer),
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('OpeningExperience module', () => {
  it('safely detects WebGL absence in non-GL environments', () => {
    expect(supportsWebGL()).toBe(false);
    expect(shouldUseInteractiveGalaxy('opening-initial-galaxy', false)).toBe(false);
    expect(shouldUseInteractiveGalaxy('opening-initial-galaxy', true)).toBe(false);
    expect(shouldUseInteractiveGalaxy('minimal-dark', false)).toBe(false);
    expect(shouldUseInteractiveGalaxy('none', false)).toBe(false);
  });

  it('skips directly to settled intro with neutral placeholders when reduced motion is preferred', () => {
    mockMatchMedia(true);
    const onReady = vi.fn();

    render(<OpeningExperience onReady={onReady} />);

    expect(screen.getByRole('heading', { name: '[Your Name]' })).toBeInTheDocument();
    expect(screen.getByText('[Your Role or Focus Area]')).toBeInTheDocument();
    expect(screen.getByTestId('opening-static-fallback-adapter')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /replay opening/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /skip intro/i })).not.toBeInTheDocument();
    expect(onReady).toHaveBeenCalled();
  });

  it('uses the static fallback when overridden to a non-galaxy preset', () => {
    mockMatchMedia(false);

    render(
      <OpeningExperience
        openingBackgroundOverrides={{ preset: 'minimal-dark' }}
        introBackgroundOverrides={{ preset: 'minimal-dark' }}
      />
    );

    expect(screen.getByTestId('opening-static-fallback-adapter')).toBeInTheDocument();
    expect(screen.queryByTestId('opening-initial-galaxy-adapter')).not.toBeInTheDocument();
  });

  it('allows skipping immediately to the intro state and reveals replay', () => {
    mockMatchMedia(false);
    const onReady = vi.fn();

    render(<OpeningExperience onReady={onReady} />);

    const skipButton = screen.getByRole('button', { name: /skip intro/i });
    fireEvent.click(skipButton);

    const replayButton = screen.getByRole('button', { name: /replay opening/i });
    expect(replayButton).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /skip intro/i })).not.toBeInTheDocument();
    expect(onReady).toHaveBeenCalled();

    fireEvent.click(replayButton);
    expect(screen.getByRole('button', { name: /skip intro/i })).toBeInTheDocument();
  });
});
