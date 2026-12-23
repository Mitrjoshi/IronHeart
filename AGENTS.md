# Agent notes

## Commands
- Install: `npm ci` (`package-lock.json` is the source of truth).
- Dev: `npm run dev` (Vite with `--host`).
- Checks: `npm run lint` (ESLint over `.`), `npm run typecheck` (`tsc -b` project refs), `npm run build` (`tsc -b && vite build`).
- Tests: `npm test` runs the only automated test, `node --test src/features/gamification/gamification.test.mjs`. No other test runner is configured; run that file directly with `node --test` for a focused check.

## Architecture
- React 19 + Vite + TypeScript app. Entry: `src/main.tsx` shows a loading state, initializes the TinyBase local persister (`schedule-store`) via `initStore()` from `src/store/schema.ts`, then mounts TanStack Router. The service worker (`/sw.js`) is registered only in production.
- Routing: file routes live in `src/routes/`; `src/routeTree.gen.ts` is generated—edit route files, not the generated tree. Routes are thin wrappers that validate search params with `src/lib/search.ts` and render feature screens from `src/features/*`.
- State/data: TinyBase table schema and persistence live in `src/store/schema.ts`; store read/write hooks live in `src/hooks/store/*` and operate on store rows directly. When changing persisted data shape, update the schema and all affected hooks/components together.
- Shared code: UI in `src/components/*`, utilities in `src/lib/*` and `src/utils.ts`, static/domain data in `src/constants/*`. `@` aliases `src` (configured in both Vite and tsconfig).

## Repo-specific gotchas
- ESLint uses flat config (`eslint.config.js`). `src/routes/**/*.tsx` disables `react-refresh/only-export-components`; `src/constants/foods.ts` is a large imported catalogue with relaxed lint rules.
- `src/features/gamification/gamification.test.mjs` is the executable spec for gamification logic; it imports `.ts` modules directly and sets `process.env.TZ` for date-sensitive assertions.
- No CI workflows and no repo-local `opencode.json` were found. `README.md` is the default Vite template, not project-specific guidance.
