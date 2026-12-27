@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Versions matter

- **Next.js 16.2.4** + **React 19.2.4** — both newer than typical training data. Per `AGENTS.md`, consult `node_modules/next/dist/docs/` before writing framework code; do not assume Next 13/14/15 APIs still apply.
- Package manager: **pnpm** (see `pnpm-lock.yaml`, `pnpm-workspace.yaml`). Do not introduce npm/yarn lockfiles.

## Commands

```bash
pnpm install      # install
pnpm dev          # next dev (http://localhost:3000)
pnpm build        # next build
pnpm start        # next start (after build)
pnpm lint         # eslint (flat config, eslint.config.mjs)
```

There is no test runner yet. Vitest is planned (see roadmap) but not installed — do not add `pnpm test` to instructions until it exists.

## Project state

This is an **early-stage scaffold**. Only the `create-next-app` boilerplate exists:

- `app/` — App Router entry (`layout.tsx`, `page.tsx`, `globals.css`); Geist/Geist Mono fonts wired up; default metadata still says "Create Next App".
- `public/` — default SVG assets.
- No `src/`, no `features/`, no `lib/`, no `store/`, no Supabase/React Query/Zustand/Radix yet.

Implication: when adding code, you are likely **establishing** a convention rather than following one. Cross-check against `docs/frontend-init-proyect.md` (the setup roadmap) before inventing structure — most architectural decisions are pre-decided there even if not yet implemented.

## Product context (TabSpot)

A ChordPro-based **tablature/score app** for musicians. Two pieces are load-bearing for product correctness and must have tests as soon as Vitest lands:

1. **ChordPro parser** — turns ChordPro source into renderable structure.
2. **Chord transposition algorithm** — math-based, drives the live transpose UI.

UI is **"Stage Focus" / dark-first** (designed for use while playing an instrument):
- Monospace font is **mandatory** for score rendering (chord-over-lyric alignment depends on it).
- Touch targets ≥ **56×56 px**.
- Score line-height ≥ **250%** (room for floating chord above lyric).
- Use `next-themes` (planned) for theme; default dark, avoid FOUC.

## Planned architecture (Feature-Sliced Design)

Per `docs/frontend-initial-idea.md` and `docs/frontend-init-proyect.md`, code will live under `src/` once that migration happens:

```
src/
  app/         Next.js routes/layouts (move from current top-level app/)
  components/  Global UI (Radix primitives + CSS Modules)
    ui/        Generic buttons/inputs
  features/    Domain logic
    tabs/      ChordPro parser, scroll controls, transpose math
    auth/      Supabase session
    catalog/   Listings, search/filters
  lib/         Clients/config (Supabase, fetchers, env)
  store/       Zustand stores (e.g. useUIStore)
  styles/      Design tokens, global resets
```

**Path alias:** `tsconfig.json` currently maps `@/*` → `./*` (repo root). The roadmap calls for `@/*` → `./src/*` once `src/` exists — update both together when you do that migration; do not let the alias drift from the actual layout.

## Styling rules

- **CSS Modules only** (`*.module.css`). No Tailwind — explicitly rejected during init.
- **Radix UI primitives** for accessible behavior (modals, dropdowns, tooltips); supply your own styles via CSS Modules.
- Define design tokens as **native CSS variables** in `app/globals.css` (or `src/styles/` after migration).

## Stack to add (do not invent alternatives)

When a roadmap step lands, use exactly these libraries — they are pre-decided:

- Env validation: `@t3-oss/env-nextjs` + Zod (build must fail on missing vars).
- Forms: `react-hook-form` + `@hookform/resolvers` + Zod schemas.
- Server state: `@tanstack/react-query` (+ devtools).
- Client state: `zustand`.
- Auth/DB: `@supabase/supabase-js`.
- Dates: `date-fns`.
- Theming: `next-themes`.
- Tests: `vitest` + `@testing-library/react` + `happy-dom`/`jsdom`.
- Quality: ESLint + Prettier + Husky + lint-staged.

If the user asks for something equivalent (e.g. Jotai, SWR, Day.js, Tailwind), flag the conflict with the roadmap before substituting.

<!-- sdd-lite:start generated_at="2026-12-27T13:07:06Z" version="0.4" package_root="sdd-lite" -->
You have access to `sdd-lite`, a structured workflow for bounded repository changes.

## Worker bypass — evaluate first

If the current prompt is a delegated handoff containing all of these controls:

```yaml
sddl_role: phase-worker | review-worker
stage: sddl-*
execution_profile: sddl-light | sddl-framer | sddl-explorer | sddl-architect | sddl-sequencer | sddl-executor | sddl-reviewer | sddl-qa
orchestration_allowed: false
runtime_loading_allowed: false
```

do not activate or read the sdd-lite runtime, do not load orchestration modules, do not ask for session mode, and do not route stages. Execute only the named canonical skill under `sdd-lite/skills/`, honor its scope and injected standards, return its result contract, and stop. A worker never launches descendants.

## Main-session activation

Activate sdd-lite for the main agent when:

- the user explicitly asks for sdd-lite (`sdd`, `sddl`, `con sdd-lite`, or equivalent)
- a feature, refactor, or fix has uncertain scope or approach
- work spans multiple files, lacks acceptance criteria, or carries non-trivial risk

Do not auto-activate for explanations, clear one-line fixes, or conversational exploration. For substantial work not explicitly requesting SDD, offer it once without forcing it; proceed normally if declined or ignored.

## Main-session runtime

When active, read `sdd-lite/orchestrator/SDDL-RUNTIME.md` once and keep it as the main session's orchestration authority. Follow its module trigger table; never preload every module. The main agent alone owns routing, approvals, result processing, and orchestrator-owned ledger writes.

Use canonical skills under `sdd-lite/skills/`, standards at `./sdd-lite/skill-catalog.md`, and schemas under `sdd-lite/schemas/`. Run bootstrap preflight first, recover from persisted evidence before asking, and keep persisted artifacts in English while chat may be `es` or `en`.

## Platform: Claude Code

- Resolve `execution_profile` from the handoff (or the stage map in `skills/_shared/sddl-flow-contract.md`) and delegate through the native Agent tool as that named type (`sddl-light`, `sddl-framer`, `sddl-explorer`, `sddl-architect`, `sddl-sequencer`, `sddl-executor`, `sddl-reviewer`, `sddl-qa`). Fresh context; wait for the result. Do not use the Skill tool or a history fork as the stage launcher. Do not use the built-in Explore type.
- `interactive`/`auto` controls pacing only. It never bypasses `stage_approval` or another mandatory gate.
- Parallelize only independent read-only work or fully disjoint write scopes. Never overlap artifact writes.
- For 4R and judgment-day, first load `sdd-lite/orchestrator/modules/review-runtime.md`, then launch each selected lens, judge, or refuter as waited `sddl-reviewer` workers. Judges remain blind; workers return findings only.
- Every child receives the worker-bypass controls including `execution_profile`. If it discovers out-of-scope work, it returns `partial` or `blocked`; it does not delegate.
- If the named `sddl-*` agent type is not available (adapters not installed or stale), launch `general-purpose` with `model` taken from that profile in `sdd-lite/templates/agents/profiles.yaml`, paste the body of `sdd-lite/templates/agents/claude/<profile>.md` at the top of the handoff, state that host-level tool limits are not enforced, and recommend rerunning `sddl-init`.
- Under `auto` or `bypassPermissions`, the host ignores `permissionMode: plan` in `sddl-explorer`/`sddl-reviewer`; read-only is then prompt-level only. Keep the review-runtime rule: reject and audit any worker file write.

If the Agent tool is denied or unavailable, state that fresh-context isolation is unavailable and execute the named **skill** in the main context — do not claim a named agent ran. Continue under the complete runtime contract, persist state after each stage, and explain the degradation when a mandatory delegation trigger fires.
<!-- sdd-lite:end -->
