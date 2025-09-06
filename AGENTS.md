# Repository Guidelines

## Project Structure & Module Organization
- Root-level React + Vite + TypeScript app (no `src/` folder).
- Entry points: `index.html`, `index.tsx` → `App.tsx`.
- Game logic: `App.tsx`, with helpers in `hooks/` (`useGameLoop.ts`, `useKeyboardControls.ts`).
- Constants and types: `constants.ts`, `types.ts`.
- Build config: `vite.config.ts`, TypeScript config: `tsconfig.json`.
- Assets: co-locate next to usage; prefer relative imports. Example: `./images/coin.png`.

## Build, Test, and Development Commands
- Install: `npm install` — install dependencies.
- Develop: `npm run dev` — start Vite dev server with HMR.
- Build: `npm run build` — produce production bundle in `dist/`.
- Preview: `npm run preview` — serve the built app locally.

## Coding Style & Naming Conventions
- Language: TypeScript (ES2022), React 19 JSX runtime.
- Indentation: 2 spaces; max line length ~100–120 chars.
- Naming: `PascalCase` for React components, `camelCase` for variables/functions, `UPPER_SNAKE_CASE` for constants.
- Files: components/hooks as `.tsx`/`.ts`; keep single-responsibility modules.
- Imports: use relative paths or `@/*` as configured in `tsconfig.json`.
- Lint/format: no enforced tooling in repo; if using Prettier, apply defaults and keep diffs minimal.

## Testing Guidelines
- No test framework is configured. If adding tests, prefer Vitest + React Testing Library.
- Place unit tests alongside files or under `__tests__/` (e.g., `hooks/__tests__/useGameLoop.test.ts`).
- Aim for deterministic logic in helpers; mock time/RAF where needed.
- Target key mechanics (physics timing, input handling) and regressions.

## Commit & Pull Request Guidelines
- Commits: follow Conventional Commits when possible (`feat:`, `fix:`, `refactor:`). Keep messages imperative and scoped.
- Branches: use short, descriptive names (e.g., `feat/jump-physics-tuning`).
- PRs: include purpose, notable changes, screenshots/GIFs for UI/gameplay, and repro steps. Link issues where relevant.
- Keep PRs focused and reviewable; update docs when behavior changes.

## Security & Configuration Tips
- Secrets: create `.env.local` and set `GEMINI_API_KEY` if required (see `README.md`). Do not commit `.env*` files.
- Review third-party deps on upgrade; run `npm audit` as needed.
