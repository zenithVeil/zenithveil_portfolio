import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { applyThemeTokens, DEFAULT_THEME, OPENING_PLACEHOLDERS } from './config';

/**
 * M1 scaffold root. M2 mounts the independent OpeningExperience module here.
 */
export function App() {
  useEffect(() => {
    applyThemeTokens(DEFAULT_THEME);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <main
        className="flex min-h-screen flex-col items-center justify-center px-6 text-center"
        style={{ backgroundColor: 'var(--bg-base)', color: 'var(--ink-primary)' }}
      >
        <p
          className="text-xs uppercase tracking-[0.2em]"
          style={{ color: 'var(--ink-muted)', fontFamily: 'var(--font-mono)' }}
        >
          {OPENING_PLACEHOLDERS.eyebrow}
        </p>
        <h1
          className="mt-4 text-4xl font-medium tracking-tight sm:text-5xl"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {OPENING_PLACEHOLDERS.displayName}
        </h1>
        <p className="mt-3 max-w-md text-sm" style={{ color: 'var(--ink-secondary)' }}>
          {OPENING_PLACEHOLDERS.headline}
        </p>
      </main>
    </MotionConfig>
  );
}

export default App;
