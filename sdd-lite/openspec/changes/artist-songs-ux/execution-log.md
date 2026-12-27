# Execution Log

## Handoff Digest

- change_name: artist-songs-ux
- route: continue-lite
- latest_stage_id: S3
- latest_stage_status: completed
- latest_files_changed: tab route (breadcrumb, loading state), pill width and `+1` name on the artist route
- latest_check_result: passed
- latest_next_action: 4R review of the S1-S3 diff, then final QA

## Summary

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite
- lifecycle_status: implementing
- current_stage_id: S3
- execution_source: plan-stage-table
- qa_handoff_policy: recommend `sddl-qa-review` when a completed stage needs structured review before continuing
- git_side_effects: none

## Stage Overview

| Stage Id | Goal | Touches Code | Approval Status | Execution Status | Last Updated | Notes |
|---|---|---|---|---|---|---|
| S1 | Catalog types, constants, pure functions, `useSearchParamText`, `Input` ref type, with tests | yes | approved | completed | 2026-12-27T14:38:34Z | Checks passed |
| S2 | Artist page rows, search, CSS, component tests | yes | approved | completed | 2026-12-27T14:58:06Z | Checks and smoke passed |
| S3 | Tab page breadcrumb and loading state, with tests | yes | approved | completed | 2026-12-27T15:52:00Z | Checks and smoke passed; includes two S2 adjustments |

## Execution Rules

- Execute one approved stage per invocation.
- Use `plan.md` as the source of truth for stage order, expected scope, and validation.
- Keep prior stage history visible; do not erase earlier entries.
- Use this artifact as the execution ledger and resume anchor for implementation progress.
- Record contradiction, scope drift, and blast-radius findings explicitly when they occur.

## Stage Log

### Stage `S1`

- stage_digest: Logic and hook for tab labels, song matching and the `?q=` mirror; no UI consumer yet.
- approval_checkpoint_id: cp-s1-approval
- approval_decision_id: dec-s1
- planned_scope: files listed under S1 in `plan.md`
- actual_files_changed: same as planned (below)
- touches_code: yes
- quick_check_status: passed
- qa_review_status: not_applicable
- execution_status: completed
- next_action: request stage approval for S2

#### Planned Work

- AC: T2-T6, T7 (count), S2-S4, S5 (literal match), S6, S7 (hook), Q2.

#### Preconditions And Sync Checks

- Working tree was clean; target files matched the design.
- Checked the Next.js 16 docs for `useSearchParams`, `usePathname` and native `history.replaceState`, and the router's `replaceState` patch.

#### Changes Applied

- `src/features/catalog/catalog.types.ts`: `ArtistSongPreviewTab`, `TabLinkItem`, `SongTabSummary`; optional `ArtistSong.previewTabs`.
- `src/features/catalog/catalog.constants.ts` (new): five constants from the design.
- `src/features/catalog/catalog.utils.ts` and `catalog.utils.test.ts` (new).
- `src/hooks/useSearchParamText.ts` and `useSearchParamText.test.ts` (new).
- `src/components/ui/Input/Input.tsx`: `ref` added to `InputProps`, type only.

#### Scope And Blast Radius Notes

- No stop condition triggered: the `Input` change is a type only, lint accepts the hook, and every design signature holds.
- `URLSearchParams` re-serializes the query on write, so other params keep their values but may change encoding (`%20` becomes `+`).

#### Quick Check

- checks_planned: lint, format, tests, typecheck, build
- checks_run: `pnpm lint` (0 errors, 4 baseline warnings), `pnpm format:check`, `pnpm test` (197 passed, 145 baseline plus 52), `pnpm exec tsc --noEmit`, `pnpm build` with dummy public env values
- checks_skipped: browser smoke (planned for S2; nothing renders the new code yet)
- findings_summary: all passed
- continue_recommendation: continue

#### Evidence

| Kind | Reference | Notes |
|---|---|---|
| Unit tests | `catalog.utils.test.ts` | T2-T7, S2-S6, Q2 |
| Hook tests | `useSearchParamText.test.ts` | S7 and URL sync rules, with mocked `next/navigation` |
| Mutation check | 13 temporary source breakages | Each made its test file fail; sources restored and tests rerun |

#### Decisions And Blockers

- No blockers. Stage QA review not needed: isolated code without consumers; final QA covers it.
- Not yet verified: hook behavior against the real Next router (S2 smoke).

#### User-Facing Summary

- S1 is complete with no visible change in the app.

### Stage `S2`

- stage_digest: Artist page rows with direct tab access and client-side song search.
- approval_checkpoint_id: cp-s2-approval
- approval_decision_id: dec-s2
- planned_scope: files listed under S2 in `plan.md`
- actual_files_changed: same as planned (below)
- touches_code: yes
- quick_check_status: passed
- qa_review_status: deferred (4R review once after S3, then final QA)
- execution_status: completed
- next_action: request stage approval for S3

#### Planned Work

- AC: T1, T7 (render), T8, T9, S1, S7, S10-S12, A4; browser smoke also covers S5, S8, S9 and A1-A3.

#### Preconditions And Sync Checks

- S1 changes present and uncommitted, and kept. Artist page files matched the design.
- Checked the Next.js 16 docs for `useLinkStatus` and the `Link` `prefetch` prop.

#### Changes Applied

All under `src/app/(public)/artists/[slug]/`:

- `ArtistDetailClient.tsx`: keeps the header and the zero-songs empty state; delegates the list.
- `page.module.css`: removed the row styles that became unused.
- `components/`: `ArtistSongList`, `ArtistSongRow`, `SongActionLink`, `PendingLabel`, each with a CSS Module.
- Tests: `ArtistSongList.test.tsx` (also covers the zero-songs state), `ArtistSongRow.test.tsx`, `PendingLabel.test.tsx`; `SongActionLink` is covered through the row tests.

#### Scope And Blast Radius Notes

- No stop condition triggered. `page.tsx`, the navbar and shared primitives are unchanged by this stage.
- `ArtistSongList` reuses the heading classes of `../page.module.css`, so the heading keeps one definition.
- Values the design leaves open: fully rounded pills with medium weight, pending opacity 0.5, `No tabs yet` bottom padding on mobile, `min-width: 0` on the search input.
- The count badge name uses the visible text (`1 tab, {title}`), so the singular satisfies AC-T9.
- `+1` is named `+1 more tabs, {title}`, following the design template literally; the grammar is left for a user decision.

#### Quick Check

- checks_planned: lint, format, tests, typecheck, build, browser smoke
- checks_run: `pnpm lint` (0 errors, 4 baseline warnings), `pnpm format:check`, `pnpm test` (221 passed, 197 before this stage plus 24), `pnpm exec tsc --noEmit`, `pnpm build` with dummy public env values, Playwright smoke on the production build with a mock backend
- checks_skipped: full AC-Q3 matrix (final QA)
- findings_summary: all passed; one console warning type predates this stage (below)
- continue_recommendation: continue

#### Evidence

| Kind | Reference | Notes |
|---|---|---|
| Component tests | `components/*.test.tsx` | T1, T7-T9, S1, S7, S10-S12, A4 |
| Smoke, rows (1280px, 320px, both themes) | throwaway, not committed | With and without `previewTabs`, 0, 1, 2 and more than 2 tabs; 29 touch boxes at least 56px, none overlapping; no overflow in `main`; rows 57px on desktop, 113px with tabs on mobile |
| Smoke, search | throwaway | Type then open a song or tab at once (click and keyboard), go back: input, `q`, heading and results restored; `history.length` unchanged by typing; no request while typing or clearing; `?q=` gives filtered server HTML with JavaScript off; special characters survive reload; Escape and the clear button remove `q` |
| Smoke, focus and pending | throwaway | 2px outline with 2px offset on input, title, pills, `+N` and clear button; order follows layout; clicked label dims while pending |
| Console | throwaway | No errors or hydration warnings. Unused CSS preload warnings for the `/songs` and `/artists` listings also appear on the unchanged song page (navbar prefetch) |
| Screenshots | session scratch folder | Reviewed, no visual defects found |

#### Decisions And Blockers

- No blockers. The hook works against the real Next router, which closes the S1 open item.
- Observed, unchanged by design: the logged-out navbar overflows at 320px (OQ-9).

#### User-Facing Summary

- The artist page now links straight to up to two tabs per song and, from 10 songs on, can be searched.

### Stage `S3`

- stage_digest: Tab page breadcrumb and loading state, plus two approved S2 adjustments (pill width, `+1` name).
- approval_checkpoint_id: cp-s3-approval
- approval_decision_id: dec-s3
- planned_scope: files listed under S3 in `plan.md`, plus the files named by the two adjustments
- actual_files_changed: same as planned (below)
- touches_code: yes
- quick_check_status: passed
- qa_review_status: deferred (4R review of S1-S3, then final QA)
- execution_status: completed
- next_action: run the 4R review, then `sddl-qa-review`

#### Planned Work

- AC: P1, P2; P3 and P4 by smoke; A1, A2, A5 for the breadcrumb.
- A1: 56px minimum pill width so short pills align. A2: `+1 more tab, {title}` when one tab remains.

#### Preconditions And Sync Checks

- S1 and S2 changes present and uncommitted, and kept. Tab page files matched the design.
- Checked the Next.js 16 docs for `loading.js`, `not-found.js` and streamed status codes.

#### Changes Applied

- `src/app/(public)/tabs/[id]/components/`: `TabBreadcrumb.tsx`, `.module.css`, `.test.tsx` (new).
- `src/app/(public)/tabs/[id]/loading.tsx` (new).
- `src/app/(public)/tabs/[id]/TabDetailClient.tsx`: breadcrumb replaces `Back`; `ArrowLeft` import removed; header unchanged.
- `src/app/(public)/tabs/[id]/page.module.css`: `.backLink` removed, `.center` added.
- `src/app/(public)/artists/[slug]/components/SongActionLink.module.css`: `min-width: 56px` on the pill (`box-sizing: border-box` confirmed in the browser).
- `src/app/(public)/artists/[slug]/components/ArtistSongRow.tsx` and its test: singular name for one extra tab.
- `design.md`: `+N` name template updated. `state.yaml`: `risk-more-tabs-copy` closed (removed from `open_risks`).

#### Scope And Blast Radius Notes

- No stop condition triggered: not-found still renders with `loading.tsx`, and neither the header nor a `not-found.tsx` changed.
- Values the design leaves open: breadcrumb uses `--text-2` and `--fs-sm`, `--space-1` gaps between crumbs and between wrapped lines, 56px minimum width and height per link, default prefetch.
- The pill minimum width comes from the S3 approval; the CSS section of `design.md` does not list it.

#### Quick Check

- checks_planned: lint, format, tests, typecheck, build, browser smoke
- checks_run: `pnpm lint` (0 errors, 4 baseline warnings), `pnpm format:check`, `pnpm test` (225 passed, 221 before this stage plus 4), `pnpm exec tsc --noEmit`, `pnpm build` with dummy public env values, Playwright smoke on the production build with a mock backend, 1280px and 320px, both themes
- checks_skipped: full AC-Q3 matrix (final QA)
- findings_summary: stage behavior passed; two pre-existing overflows and known console warnings (below)
- continue_recommendation: continue

#### Evidence

| Kind | Reference | Notes |
|---|---|---|
| Component test | `components/TabBreadcrumb.test.tsx` | P1, P2, default prefetch |
| Component test | `ArtistSongRow.test.tsx` | `+1 more tab` |
| Smoke, loading | throwaway, not committed | Delayed tab: spinner about 0.15s after the pill click, on direct load too; then the tab; browser back restores `q`, input and results |
| Smoke, not found | throwaway | Missing tab shows the not-found UI on direct load (200, `noindex`) and after client navigation |
| Smoke, breadcrumb | throwaway | Links resolve without `q`; boxes at least 56px, no overlap; long names wrap at 320px; 2px focus outline with 2px offset |
| Smoke, pills | throwaway | Pills at least 56px wide; first pill left edges (320px) and last pill right edges (1280px) align with 0px spread over 9 rows |
| Smoke, artist regression | throwaway | S2 layout and search checks pass; with JavaScript off the filtered row is in the streamed segment, which the older script did not look at |
| Console | throwaway | No errors or hydration warnings. Three unused CSS preload warnings (navbar listing prefetch), the same on the unchanged song page |
| Screenshots | session scratch folder | Reviewed in both themes |

#### Decisions And Blockers

- No blockers.
- Pre-existing, reported only: at 320px an unbroken long artist name in the unchanged tab header link overflows `main`; a long `{start_of_tab}` line also does (score styles unchanged). Both measure the same with the breadcrumb removed.
- The logged-out navbar still overflows at 320px (OQ-9); tabbing through it can leave the page scrolled sideways.

#### User-Facing Summary

- The tab page shows an `Artist / Song` breadcrumb and a loading spinner; short pills on the artist page now line up.

### Final QA Fix (QA-1)

- approved at `cp-final-review`; applied 2026-12-27T17:46:00Z
- `ArtistSongRow.module.css`: vertical padding on the title link, so wrapped titles no longer touch the row separator.
- checks and browser scripts rerun: see `qa-report.md`, QA-1 Recheck.
