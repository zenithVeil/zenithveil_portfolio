import { describe, expect, it } from 'vitest';
import {
  DEFAULT_MOTION_CONFIG,
  DEFAULT_THEME,
  OPENING_PLACEHOLDERS,
  applyThemeTokens,
  resolveMotionConfig,
  resolveViewBackground,
} from '../config';

describe('configurable design system', () => {
  it('applies semantic dark theme tokens to a target element', () => {
    const el = document.createElement('div');
    applyThemeTokens(DEFAULT_THEME, el);
    expect(el.style.getPropertyValue('--bg-base')).toBe(DEFAULT_THEME.colors.bgBase);
    expect(el.style.getPropertyValue('--ink-primary')).toBe(DEFAULT_THEME.colors.inkPrimary);
    expect(el.style.getPropertyValue('--accent-primary')).toBe(DEFAULT_THEME.colors.accentPrimary);
  });

  it('uses the initial galaxy preset ONLY for opening/intro, not default pages', () => {
    const opening = resolveViewBackground('opening');
    const intro = resolveViewBackground('intro');
    const projects = resolveViewBackground('projects');
    const contact = resolveViewBackground('contact');

    expect(opening.preset).toBe('opening-initial-galaxy');
    expect(intro.preset).toBe('opening-initial-galaxy');
    expect(intro.effects.ambientOpacity).toBeLessThan(opening.effects.ambientOpacity);
    expect(intro.effects.cameraDistance).toBeGreaterThan(opening.effects.cameraDistance);

    expect(projects.preset).toBe('minimal-dark');
    expect(projects.effects.particleDensity).toBe(0);
    expect(contact.preset).toBe('minimal-dark');
    expect(contact.effects.enableParallax).toBe(false);
  });

  it('allows overriding view background presets cleanly', () => {
    const overridden = resolveViewBackground('opening', {
      preset: 'minimal-dark',
      effects: {
        ...resolveViewBackground('opening').effects,
        enableParallax: false,
      },
    });
    expect(overridden.preset).toBe('minimal-dark');
    expect(overridden.effects.enableParallax).toBe(false);
  });

  it('validates motion configuration bounds and allows overrides', () => {
    const cfg = resolveMotionConfig({ openingDurationMs: 1800, parallaxStrength: 0.03 });
    expect(cfg.openingDurationMs).toBe(1800);
    expect(cfg.parallaxStrength).toBe(0.03);
    expect(cfg.easePrimary).toBe(DEFAULT_MOTION_CONFIG.easePrimary);
    expect(() => resolveMotionConfig({ parallaxStrength: 5 })).toThrow();
  });

  it('keeps placeholder copy strictly neutral with no fabricated personal data', () => {
    expect(OPENING_PLACEHOLDERS.displayName).toMatch(/^\[.*\]$/);
    expect(OPENING_PLACEHOLDERS.headline).toMatch(/^\[.*\]$/);
    expect(OPENING_PLACEHOLDERS.summary).not.toMatch(/@/);
  });
});
