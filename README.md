# zenith-portfolio

A personal portfolio built incrementally with React, Vite, TypeScript, Tailwind CSS, Three.js / React Three Fiber, GSAP, and Framer Motion — backed in a later phase by Supabase (Auth, Postgres RLS, and Storage) and targeted for Vercel deployment.

## Current Status

- **Phase 1 (In Progress):** Independent, configurable opening view (`M0` -> `M2`), followed by a mandatory Design Review Gate before finalizing visual direction or implementing remaining pages.
- **Galaxy theme note:** The galaxy scene is only the initial direction for the opening view. Backgrounds, effects, animations, colors, and transitions are all configurable and replaceable.

## Repository & GitHub Checkpoints

- Remote (`origin`): `https://github.com/zenithVeil/zenithveil_portfolio.git`
- Default branch: `main`
- Every completed milestone is verified, checked for secrets, committed with a descriptive message, and pushed to `origin main` (never force pushed).

## Planned Structure

- `src/config/` — Replaceable theme, motion, per-view background, and placeholder content configuration.
- `src/features/opening/` — Isolated opening view module with pluggable background adapters.
- `src/pages/` — Added after the Phase 1 Design Review Gate (public pages + lazy-loaded private owner dashboard).
- `supabase/` — Added in Phase 3 (schema, `is_owner()` RLS policies, private draft staging, and Storage policies).

## Local Setup (Available After M1)

```powershell
npm install
npm run dev
```

## Security Notes

- Never commit `.env` files, API secrets, or Supabase `service_role` keys.
- Use `.env.example` as a template for local client-safe variables only.
