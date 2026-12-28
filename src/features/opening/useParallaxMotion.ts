import { useEffect, useRef } from 'react';
import type { ParallaxState } from './types';

interface UseParallaxMotionOptions {
  enabled: boolean;
  /** Exponential damping factor in (0, 0.5]; smaller = silkier easing. */
  damping: number;
  /** Optional callback invoked each animation frame with the latest smoothed values. */
  onFrame?: (state: ParallaxState) => void;
}

/**
 * Tracks pointer movement relative to the viewport center and eases a mutable
 * ref toward the target using requestAnimationFrame. Automatically disables
 * itself on coarse/touch-only pointers or when `enabled` is false.
 */
export function useParallaxMotion({
  enabled,
  damping,
  onFrame,
}: UseParallaxMotionOptions): React.MutableRefObject<ParallaxState> {
  const currentRef = useRef<ParallaxState>({ x: 0, y: 0 });
  const targetRef = useRef<ParallaxState>({ x: 0, y: 0 });
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  useEffect(() => {
    const canTrack =
      enabled &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      !window.matchMedia('(pointer: coarse)').matches;

    if (!canTrack) {
      targetRef.current = { x: 0, y: 0 };
      currentRef.current = { x: 0, y: 0 };
      onFrameRef.current?.(currentRef.current);
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        return;
      }
      const nx = (event.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (event.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      targetRef.current.x = Math.max(-1, Math.min(1, nx));
      targetRef.current.y = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      targetRef.current.x = 0;
      targetRef.current.y = 0;
    };

    let rafId = 0;
    const tick = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.x += (tgt.x - cur.x) * damping;
      cur.y += (tgt.y - cur.y) * damping;

      // Snap tiny residuals to zero for stillness when idle.
      if (Math.abs(tgt.x - cur.x) < 0.0005 && Math.abs(tgt.x) < 0.0005) {
        cur.x = 0;
      }
      if (Math.abs(tgt.y - cur.y) < 0.0005 && Math.abs(tgt.y) < 0.0005) {
        cur.y = 0;
      }

      onFrameRef.current?.(cur);
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('pointerleave', handlePointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerleave', handlePointerLeave);
      window.cancelAnimationFrame(rafId);
    };
  }, [enabled, damping]);

  return currentRef;
}
