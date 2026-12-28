import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { applyThemeTokens, DEFAULT_THEME } from './config';
import { OpeningExperience } from './features/opening';

/**
 * Phase 1 root: mounts the independent opening view experience only.
 * Remaining portfolio pages and the private owner dashboard stay deferred
 * until after the Design Review Gate.
 */
export function App() {
  useEffect(() => {
    applyThemeTokens(DEFAULT_THEME);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <OpeningExperience />
    </MotionConfig>
  );
}

export default App;
