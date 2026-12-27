# QA Report

## Closeout Digest

- change_name: artist-songs-ux
- review_mode: final
- reviewed_scope: full-change
- verdict: pass
- blocking_findings_digest: none; all 33 acceptance criteria pass
- residual_risk_digest: QA-1 fixed and rechecked; Safari and real devices untested
- next_action_digest: change completed; commit and open the pull request

## Summary

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite
- review_mode: final
- reviewed_scope: full-change
- target_stage_id: not applicable
- lifecycle_status_before_review: reviewing
- lifecycle_status_after_review: completed
- code_touched: yes, QA-1 fix applied after the first pass
- verdict: pass
- completion_eligible: true
- final_review_checkpoint_id: cp-final-review
- final_review_decision_id: dec-final-review
- reported_at: 2026-12-27T17:35:00Z

## Review History

| Review Id | Mode | Reviewed Scope | Verdict | Reported At | Next Action |
|---|---|---|---|---|---|
| qa-1 | final | full-change | pass_with_warnings | 2026-12-27T17:35:00Z | Final review decision |
| qa-1-recheck | final | QA-1 fix, all checks and browser matrix | pass | 2026-12-27T17:46:00Z | Commit and open the pull request |

## Review Context

- proposal_spec_reviewed: spec.md (proposal decisions read through state.yaml)
- design_plan_reviewed: design.md, plan.md
- execution_log_reviewed: yes
- previous_qa_report_reviewed: none exists
- changed_scope_reviewed: uncommitted `src` diff and new files of S1-S3
- quality_commands_considered: lint, format:check, test, typecheck, build
- review_trigger: user asked for review and QA before committing
- review_notes: production build served on port 3100 against a throwaway mock API, Chromium with Playwright, 320, 390, 768, 769 and 1280px, dark and light. Scripts and screenshots stay in the session scratch folder. No `src` file is newer than the execution log. Only processes started by QA were stopped.

## Review Evidence

- review_ledger_path: ./sdd-lite/openspec/changes/artist-songs-ux/review-ledger.md
- review_mode: 4r
- ledger_verdict: pass
- ledger_counts: confirmed=0 suspect=0 escalated=0 info=0
- open_severe_findings: 0
- ledger_findings_reused_instead_of_reanalyzed: true
- notes: ledger observations are consistent with what QA saw; no severe item.

## Acceptance Criteria

| Id | Result | Evidence |
|---|---|---|
| AC-T1 | pass | Titles link to `/songs/`, pills to `/tabs/{id}`; no nested or wrapping links |
| AC-T2 | pass | Never more than 2 tab links with 0, 1, 2 and 3 items, received order kept |
| AC-T3 | pass | `Chords`, `Tab`, `Mixed`; different types show type only |
| AC-T4 | pass | `Chords · Guitar`, `Chords · Ukulele` |
| AC-T5 | pass | `Chords 1`, `Chords 2` in received order |
| AC-T6 | pass | `Power Tab`, long unknown value and empty type (`Tab`) readable; unit tests cover null and empty instrument |
| AC-T7 | pass | `+N` above shown count only, links to the song; none when count is equal or lower |
| AC-T8 | pass | Field absent and `[]` give identical badges; count 0 gives `No tabs yet`, not a link |
| AC-T9 | pass | Role queries: names contain visible text and title, `+1 more tab` singular |
| AC-S1 | pass | 9 songs with `?q=`: no input, full list; 10 songs: input stays with 1 result |
| AC-S2 | pass | Title and subtitle match; query spanning both does not; null subtitle safe |
| AC-S3 | pass | Accents and case both directions, composed and decomposed |
| AC-S4 | pass | Edge and inner spaces collapsed; blank gives full list and no `q` |
| AC-S5 | pass | `.*` `(` `%` `&` `#` `+` `?` `=` `\` `[x]` `/` `<b>` literal and intact after reload |
| AC-S6 | pass | Original order in all queries |
| AC-S7 | pass | `q` trimmed and collapsed, typed text unchanged, other params and hash kept |
| AC-S8 | pass | After load, typing and clearing: `history.length` unchanged, zero browser requests, mock log unchanged |
| AC-S9 | pass | Reload, direct load (server HTML already filtered, JavaScript off), and back from song and tab after type-then-click at once, keyboard Enter and touch tap |
| AC-S10 | pass | `(2 of 12)`, `(0 of 12)`, `(10 of 10)`, plain otherwise |
| AC-S11 | pass | Clear by mouse and Enter empties, removes `q`, restores list, focuses input; Escape and native control also clear |
| AC-S12 | pass | `role="status"` in server HTML; count, no-match and all-songs texts; focus stays |
| AC-P1 | pass | Breadcrumb above unchanged header, no `Back`, no `q` carried |
| AC-P2 | pass | Navigation `Breadcrumb`, ordered list, hidden separator, no `aria-current` |
| AC-P3 | pass | Delayed mock: spinner within 0.1s on direct load and on click from a row |
| AC-P4 | pass | Not-found UI on direct load (200, `noindex`, accepted) and client navigation |
| AC-A1 | pass | Boxes of in-scope targets at least 56x56 with no overlap at all widths and themes, using backend enum labels (see observations) |
| AC-A2 | pass | In visual order; settled outline 2px `--accent-ctrl`, offset 2px, not clipped with horizontal scroll reset |
| AC-A3 | pass | No overflow in `main` at 320px with long titles, names and labels; nothing truncated |
| AC-A4 | pass | Searchbox named `Search songs` |
| AC-A5 | pass | CSS Modules and tokens, no literal colors, both themes, English copy |
| AC-Q1 | pass | See commands below |
| AC-Q2 | pass | Pure functions with colocated tests for T2-T7 and S2-S6 |
| AC-Q3 | pass | Matrix run with field present, absent and `[]`, 0, 1, 2 and more tabs, mobile and desktop |

## Validation Plan And Results

| Check Id | Category | Source | Planned Check | Outcome | Notes |
|---|---|---|---|---|---|
| V1 | command | config | `pnpm lint` | passed | 0 errors, 4 baseline warnings |
| V2 | command | config | `pnpm format:check` | passed | |
| V3 | command | config | `pnpm test` | passed | 225 tests, 14 files |
| V4 | command | config | `pnpm exec tsc --noEmit` | passed | |
| V5 | command | config | `pnpm build` (dummy public env) | passed | |
| V6 | behavior | spec | Browser matrix | warning | QA-1 |
| V7 | observation | design | Console errors and hydration | passed | Only unused CSS preload warnings, also on the unchanged song page |
| V8 | behavior | design | Safari, iOS and real devices | not_run | No WebKit available |

## Findings

| Finding Id | Severity | Summary | Scope | Blocking | Recommended Action |
|---|---|---|---|---|---|
| QA-1 | low | A title that wraps, with its subtitle, has no vertical padding: text starts at the row edge, against the previous separator (measured 0px at 320 and 390px; 0-1px at 769px with a four-line title; single-line rows have 16px). The old rows had padding. | `ArtistSongRow.module.css`: `.row` has inline padding only | no | Add `padding-block: var(--space-1)` to `.titleLink`. Tried as an injected style: 8px gap; desktop rows with subtitles grow from 57 to 63px |

## Observations

Not counted as findings.

- With a made-up tab type far longer than any backend value, the title link narrows to 45px at 769px. With real labels it stays at 265px or more.
- At 320px `+N` wraps to its own line after two instrument labels (row 177px), as the design allows.
- The native clear control inside the search input is smaller than 56px; it is browser UI, and the input and `Clear search` meet the size.
- History navigation by keyboard within 600ms of typing loses `q` (accepted in the design); no other route's URL was written.
- Known and accepted, confirmed where applicable: logged-out navbar overflow, tab header link (27px high) and transpose buttons unchanged, 200 with `noindex`, taller mobile rows.

## Residual Risks And Gaps

- Safari is untested. Simulating a rejected `history.replaceState` in Chromium replaces the page with the Next error screen, so the 600ms spacing is the only protection, as the design states. A sync costs up to 2 calls; reaching 100 calls in 30s would need about 30s of keystrokes each more than 600ms apart.
- Mock backend only: the real `previewTabs` shape and the slug collision bug are not verified.

## Evidence Log

| Kind | Reference | Notes |
|---|---|---|
| command | lint, format, test, typecheck, build | All passed |
| test | QA Playwright scripts (not committed) | Rows, search, navigation, layout, focus, tab page |
| observation | Screenshots `qa-*.png` in the session scratch folder | Reviewed; no defect in the realistic data set |

## Verdict Rationale

- Every acceptance criterion is met and all quality commands pass.
- QA-1 is a visible regression for long titles that the user has not yet seen or accepted, so the change is not closed silently.

## Mode-Specific Closeout Notes

- Final mode: completion is deferred until the `final_review` decision.

## Next Recommended Action

- Ask the user: fix QA-1 (small CSS change, then recheck) or accept it, mark the change completed and go to `sddl-delivery`.

## QA-1 Recheck

- fix: `padding-block: var(--space-1)` on `.titleLink` in `ArtistSongRow.module.css`, approved by the user at `cp-final-review`.
- measured: top gap of wrapped titles is 8px at 320, 390 and 769px (was 0-1px); single-line rows are still 57px high on desktop.
- commands: lint (0 errors, 4 baseline warnings), format, 225 tests, typecheck and build pass.
- browser: row, search, navigation, tab page, layout and focus scripts rerun on the new build with the same results as the first pass.
- not covered: the fix is outside the frozen 4R target; it is a one-line CSS change.
