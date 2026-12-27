# Plan

## Execution Digest

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite
- digest_summary: Three code stages: logic and hook, artist page, tab page. Each is reviewable alone and leaves lint, tests and build green.
- stage_plan_digest: S1 logic -> S2 artist page. S3 tab page has no code dependency on S1 or S2 and runs after S2 (one stage per invocation).
- validation_digest: static checks, tests and build per stage; browser smoke after S2 and S3; full browser matrix in final QA.

## Summary

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite

`design.md` is the technical source of truth for signatures, rules, names, CSS values and copy.

## Stage Plan

| Stage Id | Goal | Depends On | Expected Scope | Validation | Touches Code | Approval Required |
|---|---|---|---|---|---|---|
| S1 | Catalog types, constants, pure functions, `useSearchParamText`, `Input` ref type, with tests | none | Files under S1 | V + unit and hook tests | yes | yes |
| S2 | Artist page rows, search, CSS, component tests | S1 | Files under S2 | V + component tests + smoke | yes | yes |
| S3 | Tab page breadcrumb and loading state, with tests | none (ordered after S2) | Files under S3 | V + component test + smoke | yes | yes |

### S1: logic and hook

Files:

- `src/features/catalog/catalog.types.ts`
- `src/features/catalog/catalog.constants.ts` (new)
- `src/features/catalog/catalog.utils.ts`, `catalog.utils.test.ts` (new)
- `src/hooks/useSearchParamText.ts`, `useSearchParamText.test.ts` (new)
- `src/components/ui/Input/Input.tsx` (type only)

AC: T2-T6, T7 (count), S2-S4, S5 (literal match), S6, S7 (hook), Q2.

Hook tests (fake timers, mocked `next/navigation`): 600ms delay, flush on capture-phase window click and on `flush()`, other params and hash kept, no write on another path or after unmount, `popstate`, throwing `replaceState` caught.

Stop if: the `Input` change needs more than a type, `react-hooks` lint rejects the hook design, or a design signature cannot hold.

### S2: artist page

Files, under `src/app/(public)/artists/[slug]/`:

- `ArtistDetailClient.tsx`, `page.module.css`
- `components/`: `ArtistSongList`, `ArtistSongRow`, `SongActionLink`, `PendingLabel` (`.tsx`, with CSS Modules as needed and colocated tests)

AC: T1, T7 (render), T8, T9, S1, S7, S10-S12, A4; browser-verified in QA: S5, S8, S9, A1-A3, A5.

Constraints: module-level components, rows keyed by song id; `prefetch={false}` on all row links; input `onBlur` calls `flush`; no play icon; no navbar changes; `page.tsx` unchanged.

Smoke (production build, mock backend): at 1280px and 320px, rows with and without `previewTabs`; type, open a result, go back, and input, `q` and results are restored; no horizontal overflow in `main`.

Stop if: a shared primitive or `page.tsx` must change, or clicks are lost or `q` is not restored.

### S3: tab page

Files, under `src/app/(public)/tabs/[id]/`:

- `TabDetailClient.tsx`, `page.module.css`
- `components/TabBreadcrumb.tsx`, `.module.css`, `.test.tsx` (new)
- `loading.tsx` (new)

AC: P1, P2; P3 and P4 by smoke; A1, A2, A5 for the breadcrumb (QA).

Smoke (production build, mock backend): delayed response shows the spinner; mocked 404 shows the not-found UI; breadcrumb links resolve without `q`.

Stop if: not-found no longer renders with `loading.tsx`, or the header or a `not-found.tsx` must change.

## Validation Strategy

- V, every stage (AC-Q1): in parallel `pnpm lint` (0 errors, no more than 4 warnings), `pnpm format:check`, `pnpm test` (145 baseline plus new), `pnpm exec tsc --noEmit`; then `pnpm build` with the three `NEXT_PUBLIC_*` dummy values.
- Smoke checks and their mock backend are throwaway files outside the repo, not committed. Independent checks run in parallel; each script stays under about a minute.
- Final QA (`sddl-qa-review`, AC-Q3): the full ad hoc Playwright matrix from the design test strategy: production build, mock backend, both themes, 320px and 1280px, with and without `previewTabs`, 0, 1, 2 and more than 2 tabs, long titles and labels. AC-S8 records requests only after load.

## Dependencies And Sequencing

- S1 -> S2 -> S3. No new packages or backend work.
- Any stage stops on contradiction, scope drift or blast-radius expansion.

## Planner Stop Note

- Not applicable: `objective` is `new-feature`, route `continue-lite`.

## Approval Notes

- Each stage needs its own `stage_approval` before code is touched.
- The executor runs no git writes. Product code is committed only after final QA and explicit user approval, so stage changes accumulate uncommitted.
- The design has no `Needed Before: execution` question; OQ-9 is resolved (navbar overflow is a separate change).
- Accepted limits (design): a keyboard shortcut used within 600ms of typing loses the last keystrokes from `q`; typing while a page loads can cancel that navigation.

## Budget Notes

- Three stages; no filler or separate test stage.
