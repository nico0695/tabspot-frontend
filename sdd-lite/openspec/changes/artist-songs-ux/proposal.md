# Proposal

## Routing Digest

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite
- digest_summary: On the artist page, give direct access to tabs from each song row and add client-side song search, keeping the current visual design. Scope R1-R3 and decisions D1-D6 are user-approved.
- feasibility_signal: high; frontend only, with an optional backend field.
- scope_sketch_digest: R1 row links and tab buttons; R2 `?q=` search; R3 pure tested logic; D1 breadcrumb; D4 tab loading state.

## Summary

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite
- proposal_status: ready
- exploration_performed: false

## Readiness Check

| Gate | Verdict | Severity | Evidence |
|---|---|---|---|
| contradiction | clear |  | Scope fits project conventions |
| insufficient_context | clear |  | Approved scope, decisions, backend contract |
| ambiguous_framing | clear |  | UX-only; D1-D6 settle readings |

## Problem And Desired Outcome

- On `/artists/{slug}` each song row is a single link to `/songs/{slug}`, so reaching a tab takes an extra page, and long song lists cannot be searched.
- Outcome: a tab is one action away from the artist page and songs can be found quickly. The current visual design stays; only UX improves.

## Initial Scope Sketch

### Likely In Scope

Approved by the user on 2026-12-27.

- R1 Direct tab access. The row stops being one link; the title goes to `/songs/{slug}`.
  - Up to 2 moderately prominent tab buttons go to `/tabs/{id}`, built from existing tokens and components, labeled by type: `Chords`, `Tab`, `Mixed`.
  - `+N` goes to `/songs/{slug}`, where N is `publishedTabCount` minus the buttons shown.
  - No tabs: muted `No tabs yet`. No automatic redirect for single-tab songs.
  - No nested links, accessible names include the song, keyboard navigation, touch areas of at least 56px; on mobile the buttons go on a second line.
- R2 Client-side search (the endpoint already returns the full list): instant filter on title and subtitle, case- and accent-insensitive (`corazon` finds `corazón`), result count, empty state with a clear action, state in `?q=` without new history entries or a server refetch per keystroke.
- R3 Search matching, label building and `+N` are pure logic with tests.

User decisions:

| Id | Decision |
|---|---|
| D1 | The fixed `Back` link on the tab page becomes an `Artist / Song` breadcrumb. It does not carry `?q=`; browser back restores the search. |
| D2 | Search shows at 10 or more songs; below that, `?q=` in the URL is ignored. |
| D3 | Same type with different instruments shows the instrument (`Chords · Guitar`, `Chords · Ukulele`); same type and instrument are numbered (`Chords 1`, `Chords 2`). |
| D4 | Add `loading.tsx` to `/tabs/[id]`. |
| D5 | Without `previewTabs`, the current `N tabs` badge is shown and links to the song; count 0 shows `No tabs yet`. |
| D6 | While searching, the heading changes from `Songs (48)` to `Songs (3 of 48)`, announced to screen readers. |

Backend contract (developed in parallel in another repository; optional here so the frontend can ship first): songs in `GET /api/v1/artists/{slug}` gain `previewTabs?: { id, tabType, instrument }[]`, at most 2, published only, newest first, `[]` when none.

### Likely Out Of Scope

- Backend changes, pagination, other filters or sorting, `/songs/{slug}` redesign.
- Known backend bug: `/songs/{slug}` may open another artist's song with the same slug. The title and `+N` links stay exposed; tab buttons avoid it by using the tab id.

## Feasibility Signal

| Signal | Observation | Confidence |
|---|---|---|
| Surface | `src/app/(public)/artists/[slug]/` (server fetch, client component, CSS module); `ArtistSong` in `src/features/catalog/catalog.types.ts` lacks `previewTabs` | high |
| Reuse | Input `search` variant, Badge, EmptyState action slot; type and instrument enums in `src/lib/api/enums.ts`. Existing labels are Spanish admin copy, not reusable | high |
| Gap | Button is a native button only (no link form, max height 36px) | high |
| URL state | Next 16 docs: `window.history.replaceState` syncs with `useSearchParams` without reload | high |
| Tab page | `src/app/(public)/tabs/[id]/` has no `loading.tsx`; `TabDetailClient` holds the `Back` link and a header artist link | high |
| Testing | Vitest, Testing Library, happy-dom | high |

## Open Questions For Spec

No question is waiting on the user. Spec or design should settle these.

| Item | Why It Matters | Status |
|---|---|---|
| Numbering order in D3 and labels when only instruments differ or repeat | Deterministic, testable labels | open |
| `+N` and empty state when count and `previewTabs` disagree | Never a negative or misleading `+N` | open |
| Breadcrumb versus the existing header artist link | Avoid duplicate navigation | open |
| Link styled as button, with 56px touch area and compact look | Button primitive cannot be used as is | open (design) |
| Up to 3 distinct prefetchable links per row on long lists | Network load | open (design) |
| Narrow mobile width with two long labels plus `+N` | Layout must wrap cleanly | open (design) |

## Approval Notes

- Scope R1-R3 and decisions D1-D6 approved by the user on 2026-12-27 (`state.yaml`, checkpoint `cp-scope-approval`).
- This proposal document awaits phase validation (`cp-proposal-validation`); the session is interactive.
