import { z } from 'zod';

/**
 * Replaceable semantic design tokens.
 * No light mode or theme toggle by design. Exact palette values remain open
 * for refinement after the Phase 1 opening-view design review.
 */
export const themeTokensSchema = z.object({
  colors: z.object({
    bgBase: z.string().min(1),
    bgElevated: z.string().min(1),
    bgSubtle: z.string().min(1),
    inkPrimary: z.string().min(1),
    inkSecondary: z.string().min(1),
    inkMuted: z.string().min(1),
    borderSubtle: z.string().min(1),
    borderStrong: z.string().min(1),
    accentPrimary: z.string().min(1),
    accentSoft: z.string().min(1),
  }),
  fonts: z.object({
    display: z.string().min(1),
    sans: z.string().min(1),
    mono: z.string().min(1),
  }),
});

export type ThemeTokens = z.infer<typeof themeTokensSchema>;

export const DEFAULT_THEME: ThemeTokens = {
  colors: {
    bgBase: '#04050a',
    bgElevated: 'rgba(12, 16, 28, 0.56)',
    bgSubtle: 'rgba(148, 163, 184, 0.06)',
    inkPrimary: '#f1f5f9',
    inkSecondary: '#a1b0c4',
    inkMuted: '#64748b',
    borderSubtle: 'rgba(226, 232, 240, 0.1)',
    borderStrong: 'rgba(226, 232, 240, 0.22)',
    accentPrimary: '#b8c7e0',
    accentSoft: 'rgba(184, 199, 224, 0.12)',
  },
  fonts: {
    display: "'Space Grotesk', system-ui, -apple-system, sans-serif",
    sans: "'Inter', system-ui, -apple-system, sans-serif",
    mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  },
};

export function applyThemeTokens(
  tokens: ThemeTokens = DEFAULT_THEME,
  target: HTMLElement = document.documentElement
): void {
  const { colors, fonts } = themeTokensSchema.parse(tokens);
  const entries: Array<[string, string]> = [
    ['--bg-base', colors.bgBase],
    ['--bg-elevated', colors.bgElevated],
    ['--bg-subtle', colors.bgSubtle],
    ['--ink-primary', colors.inkPrimary],
    ['--ink-secondary', colors.inkSecondary],
    ['--ink-muted', colors.inkMuted],
    ['--border-subtle', colors.borderSubtle],
    ['--border-strong', colors.borderStrong],
    ['--accent-primary', colors.accentPrimary],
    ['--accent-soft', colors.accentSoft],
    ['--font-display', fonts.display],
    ['--font-sans', fonts.sans],
    ['--font-mono', fonts.mono],
  ];

  for (const [name, value] of entries) {
    target.style.setProperty(name, value);
  }
}
