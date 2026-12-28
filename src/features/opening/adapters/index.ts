import { lazy } from 'react';
import type { BackgroundPresetId } from '../../../config';

/**
 * Lazy-loaded Three.js / React Three Fiber initial adapter so the 3D vendor
 * bundle never blocks initial HTML/CSS/shell paint.
 */
export const LazyInitialGalaxyAdapter = lazy(() => import('./InitialGalaxyAdapter'));

export { StaticFallbackAdapter } from './StaticFallbackAdapter';

let cachedWebGLSupport: boolean | null = null;

export function supportsWebGL(): boolean {
  if (cachedWebGLSupport !== null) {
    return cachedWebGLSupport;
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    cachedWebGLSupport = Boolean(gl);
  } catch {
    cachedWebGLSupport = false;
  }
  return cachedWebGLSupport;
}

export function shouldUseInteractiveGalaxy(
  preset: BackgroundPresetId,
  reducedMotion: boolean
): boolean {
  if (reducedMotion) return false;
  if (preset !== 'opening-initial-galaxy') return false;
  return supportsWebGL();
}
