# Project Context

## Metadata

- project_name: tabspot-frontend
- project_root: .
- runtime_root: ./sdd-lite
- generated_at: 2026-12-27T13:07:06Z
- generated_by: sddl-init

## Stack Summary

| Area | Value | Evidence |
|---|---|---|
| languages | TypeScript 5 (strict), CSS Modules | `package.json`, `tsconfig.json` |
| frameworks | Next.js 16.2.4 (App Router), React 19.2.4 | `package.json` |
| runtime | Node | `package.json` |
| package_manager | pnpm | `pnpm-lock.yaml` |

## Important Directories

| Path | Role | Notes |
|---|---|---|
| `src/app/(public)` | public catalog routes | English UI |
| `src/app/admin` | admin panel | Spanish UI |
| `src/features` | domain logic | no barrels |
| `src/components/ui` | UI primitives | barrels |
| `src/lib/api` | fetchers, enums, errors | `server.ts` is server-only |
| `src/styles/tokens` | design tokens | dark default, light theme |

## Key Docs

| Path | Role | Notes |
|---|---|---|
| `docs/project-structure.md` | layout, naming, extraction rules | |
| `docs/contributing.md` | code, style and commit conventions | |
| `docs/design-system.md` | tokens and UI rules | 56 px touch targets |
| `node_modules/next/dist/docs/` | version-matched Next.js docs | mandatory per `AGENTS.md` |

## Quality Commands

| Command Type | Candidate Commands | Evidence |
|---|---|---|
| install | `pnpm install --frozen-lockfile` | lockfile |
| test | `pnpm test` | `package.json` |
| build | `pnpm build` | needs the three `NEXT_PUBLIC_*` variables of `.env.local.example` |
| lint | `pnpm lint` | `package.json` |
| typecheck | `pnpm exec tsc --noEmit` | no script; `pnpm build` also typechecks |
| format | `pnpm format:check` | `package.json` |

Baseline before any change: lint 0 errors / 4 warnings, format clean, 145 tests passing, build passing with dummy env values.

## Conventions

| Area | Convention | Evidence |
|---|---|---|
| naming and file placement | `{module}.{concern}.ts` in features; `PascalCase/PascalCase.tsx` components | `docs/project-structure.md` |
| layering / architectural pattern | server `page.tsx` fetches, colocated `*Client.tsx` renders | `src/app/(public)/artists/[slug]` |
| testing style | Vitest `describe/it`, colocated | `src/features/tabs/parser/parser.test.ts` |
| error handling | server fetch returns `null` on 404, throws `ApiError` otherwise | `src/lib/api/server.ts` |

sdd-lite conventions (fixed, not project-specific):

- Persisted bootstrap and change artifacts stay in English.
- Chat language may differ from artifact language.

## Risks And Unknowns

- `CLAUDE.md` project-state notes are outdated (it says there is no `src/` and no test runner).
- `src/proxy.ts` calls Supabase on page requests; local browser checks need a stubbed Supabase URL.
- No e2e runner in the repo; browser checks are ad hoc.
