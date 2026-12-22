# Domo Profundo — Agent Instructions

## Project
Domo Profundo is an economic simulation and business management game with 6 productive sectors, 161 buildings, 240+ products, 176 production recipes, dynamic macroeconomics, supply-chain pipelines (React Flow), banking/investments, and a 3D hexagonal world (Three.js / React Three Fiber).

## General Rules
- Inspect before modifying.
- Preserve existing valid gameplay behavior unless explicitly approved.
- Do not perform large refactors without an approved plan.
- Keep tasks limited to a defined scope.
- Avoid unnecessary dependencies.
- Avoid premature abstractions.
- Do not duplicate domain rules.
- Do not invent business behavior. Differentiate bugs from intentional mechanics; document ambiguities before altering unclear rules.
- Do not silently change API contracts.
- Do not remove active features without approval. Do not keep dead code or mocks as reference — document useful architectural context in `docs/` instead.

## Official Product & Domain Rules (Approved)
1. **New Game Defaults (Extensible via `NewGameConfig`):**
   - Initial day: `1`
   - Initial bank balance: `R$ 100.000`
   - Initial company tier: `Empreendimento Individual` (lowest tier)
   - Never hardcode debug shortcuts (`R$ 100B`, `Day 1000`) in default initialization flows. Keep initialization configurable for a future New Game setup UI.
2. **Global Market:**
   - Consolidated inside `MercadoGlobal/` (single implementation, no parallel market UIs).
   - Buy settlement: **10 days** (cash debited immediately, stock delivered after 10 days).
   - Sell settlement: **10 days** (stock deducted immediately, cash credited after 10 days).
3. **Bank Credit Limit:**
   - Official formula for both creation and periodic updates: proportional to company net worth (`patrimonio`), ranging from **0.1x (baixo)**, **0.2x (medio)** to **0.3x (alto)**. No fixed brackets or conflicting multipliers.
4. **Authentication Scope:**
   - Initial backend operates in **single-user** mode (no JWT/login/multi-account complexity yet), while keeping schema boundaries ready for future multi-user and multi-save-slot evolution.
5. **Frontend Stack Timing:**
   - Maintain **Vite + React + TypeScript strict** during `game-engine` and backend development. Migrate to Next.js only in a later consolidation stage.
6. **Bug Fixes & Changelog:**
   - Evident bugs and exploits must be fixed during extraction/reorganization (not frozen as expected behavior).
   - Every relevant fix must be recorded in `docs/CHANGELOG-REFACTOR.md` or an ADR in `docs/decisions/` with: (1) Problem, (2) Previous behavior, (3) Fix applied, (4) Official behavior.

## Architecture & Code Hygiene
- Business rules must not depend on React.
- Frontend must not access the database directly.
- Backend is authoritative for game state and economic operations.
- Use Zustand primarily for client-side UI state (never top-level `localStorage` reads outside safe guards).
- Use TanStack Query for server state.
- Keep game rules independently testable (`packages/game-engine` with injectable PRNG).
- Use Zod for runtime validation (`packages/contracts`).
- Use TypeScript strict for all new modules and migrated code.
- Never call `setState` inside another `setState` updater; never violate React Rules of Hooks.
- Never use case-mismatched import paths (must pass on Linux case-sensitive filesystems).
- Avoid introducing new non-ASCII filenames or identifiers in new TypeScript modules, and avoid new relative imports pointing directly into `../public/`.

## Testing
- Critical business rules require automated tests.
- Every bug fix should include a regression test when feasible.
- Do not modify tests merely to hide incorrect behavior.
- Run relevant tests, build, lint, and typecheck after changes and report exact verification results.

## Financial Rules
- Avoid unsafe floating-point monetary calculations (target integer cents / `BigInt` in `game-engine` and PostgreSQL).
- Validate balances, inventory, integer quantities, and transaction rules.
- Use database transactions when required for consistency.

## Agent Behavior
- Separate planning, implementation, and independent review.
- Do not claim completion without evidence.
- Report assumptions and uncertainties.
- Ask for approval before destructive or high-risk changes.
