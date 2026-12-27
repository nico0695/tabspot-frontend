# Spec

## Routing Digest

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite
- digest_summary: Artist song rows give direct access to up to 2 tabs, lists of 10 or more songs get client-side search in `?q=`, and the tab page gets a breadcrumb and a loading state.
- scope_digest: Frontend only: artist page, tab page, optional `previewTabs` type, pure tested logic. No backend, pagination, extra filters or redesign.
- acceptance_digest: AC-T* tab access, AC-S* search, AC-P* tab page, AC-A* accessibility and layout, AC-Q* quality gates. OQ-1 resolved: 200 with `noindex` accepted.

## Summary

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite

## Scope Boundary

### In Scope

- `/artists/{slug}`: song rows with separate title link, tab links, `+N` or count badge; song search.
- `/tabs/{id}`: `Artist / Song` breadcrumb in place of `Back`; `loading.tsx`.
- Optional `previewTabs?: { id, tabType, instrument }[]` on `ArtistSong`.
- Pure, tested logic for matching, labels and `+N`.

### Out Of Scope

- Backend changes, including the song slug collision bug.
- `/songs/{slug}`; the tab page header, which keeps its artist link unchanged.
- Pagination, sorting, other filters, server-side search.

### Non-Goals

- Visual redesign, automatic redirect for single-tab songs, carrying `?q=` through the breadcrumb.
- Fuzzy, word-order-independent or cross-field matching; match highlighting.

## Expected Behavior

"Shown" means the first 2 items of `previewTabs`, in backend order (newest first). An active query is one that is not blank after normalization, on a list of 10 or more songs.

| Scenario | Expected Outcome | Evidence Or Notes |
|---|---|---|
| Tabs received | Title opens the song; each button opens its tab; `+N` opens the song | R1 |
| `previewTabs` absent or `[]`, count > 0 | Badge `N tabs` (`1 tab`) links to the song | D5, dec-proposal |
| `previewTabs` absent or `[]`, count 0 | Muted `No tabs yet`, not a link | D5 |
| `previewTabs` has items, count is lower | Items are shown, no `+N`, no `No tabs yet` | Follows from the `+N` formula |
| Typing in search | List, heading and `q` update without navigation | R2, D6 |
| Opening a result, then browser back | Input and results are restored | D1 |
| Clearing by button, keyboard or native control | Full list, plain heading, no `q` | R2 |
| Fewer than 10 songs with `?q=` in the URL | No input, full list, plain heading | D2 |

## Acceptance Criteria

### Tab access

| Criteria Id | Acceptance Criteria | Validation Hint | Priority |
|---|---|---|---|
| AC-T1 | The title links to `/songs/{slug}`, each shown tab to `/tabs/{id}`. The row itself is not a link and no interactive element is nested in another. | Component test | must |
| AC-T2 | At most 2 tab links are shown, in received order, even if more arrive. | Unit: 0, 1, 2, 3 items | must |
| AC-T3 | One tab, or two of different types: label is the type only (`Chords`, `Tab`, `Mixed`), even if instruments differ. | Unit | must |
| AC-T4 | Same type, different instrument: `Chords · Guitar`, `Chords · Ukulele`. | Unit | must |
| AC-T5 | Same type and instrument: `Chords 1`, `Chords 2`; 1 is the newest (first received). | Unit | must |
| AC-T6 | An unknown type or instrument renders as readable text (`POWER_TAB` gives `Power Tab`), never raw, empty or `undefined`. | Unit | must |
| AC-T7 | `+N` = max(0, `publishedTabCount` - shown), rendered only when tabs are shown and N > 0; links to `/songs/{slug}`. | Unit: count above, equal to and below shown | must |
| AC-T8 | With no shown tabs, count > 0 gives the badge linked to the song and count 0 gives `No tabs yet`; absent and `[]` behave the same. | Component test, 4 cases | must |
| AC-T9 | Accessible names of tab links, `+N` and the badge contain their visible text and the song title. | Query by role and name | must |

### Search

| Criteria Id | Acceptance Criteria | Validation Hint | Priority |
|---|---|---|---|
| AC-S1 | The input shows when the full list has 10 or more songs and stays while results are fewer. Below 10 it is absent and `q` has no effect. | Component: 9, 10 songs | must |
| AC-S2 | A song matches when title or subtitle contains the query as one contiguous substring; a match never spans both fields. A null subtitle is safe. | Unit | must |
| AC-S3 | Case and diacritics are ignored in both directions (`corazon`/`corazón`), for composed and decomposed characters. | Unit | must |
| AC-S4 | Edge whitespace is trimmed and inner runs collapse to one space, in query and fields. A blank query means no filter and no `q`. | Unit | must |
| AC-S5 | Special characters are literal: `.*`, `(`, `%`, `&`, `#`, `+` never fail or act as patterns, and survive a reload in `q`. | Unit, browser | must |
| AC-S6 | Results keep the original song order. | Unit | must |
| AC-S7 | `q` holds the trimmed, collapsed query; other query params are preserved. URL sync never alters text being typed, including a trailing space. | Component, browser | must |
| AC-S8 | Typing and clearing add no history entries and send no request to the app server or API. | Browser: history length, network log | must |
| AC-S9 | Initial load with `?q=` and browser back from a song or tab restore input, results and heading. | Browser | must |
| AC-S10 | Heading is `Songs (N of M)` only with an active query, including N = 0 and N = M; otherwise `Songs (M)`. | Component | must |
| AC-S11 | No matches shows an empty state with a clear button that empties the input, removes `q`, restores the list and focuses the input. | Component | must |
| AC-S12 | A polite live region, present before results change, announces the count, including no results, without moving focus. | Component; accessibility tree | must |

### Tab page

| Criteria Id | Acceptance Criteria | Validation Hint | Priority |
|---|---|---|---|
| AC-P1 | A breadcrumb above the unchanged header replaces `Back`: artist links to `/artists/{slug}`, song to `/songs/{slug}`, neither with `q`. | Component | must |
| AC-P2 | It is a navigation landmark named `Breadcrumb` with an ordered list; separators are hidden from assistive technology. Neither link is marked as the current page. | Component | must |
| AC-P3 | Navigating to `/tabs/{id}` shows a loading state until the tab is ready. | Browser with delayed mock | must |
| AC-P4 | A missing tab still shows the not-found UI after the loading state is added. | Browser, mocked 404 | must |

### Accessibility and layout

| Criteria Id | Acceptance Criteria | Validation Hint | Priority |
|---|---|---|---|
| AC-A1 | Title, tab, `+N`, badge, breadcrumb and clear links or buttons, and the search input, have touch areas of at least 56x56px that do not overlap. | Browser: measured boxes | must |
| AC-A2 | All are reachable by keyboard in visual order, with a visible focus outline (2px `--accent-ctrl`, 2px offset) that is not clipped. | Browser | must |
| AC-A3 | On mobile the tab actions sit on a line below the title and may wrap further. No horizontal overflow of the page content (`main`) at 320px with two long labels, `+N` and long titles or names; labels are not truncated. | Browser at 320px | must |
| AC-A4 | The search input has the accessible name `Search songs`. | Component | must |
| AC-A5 | Styling uses CSS Modules and existing tokens only and works in dark and light themes; public copy is English. | Review, browser | must |

### Quality gates

| Criteria Id | Acceptance Criteria | Validation Hint | Priority |
|---|---|---|---|
| AC-Q1 | `pnpm lint` (no new warnings), `pnpm format:check`, `pnpm test` and `pnpm build` pass. | Command output | must |
| AC-Q2 | Matching, labels and `+N` are pure functions with colocated tests covering AC-T2 to AC-T7 and AC-S2 to AC-S6. | Test review | must |
| AC-Q3 | Browser check with mocked data passes with and without `previewTabs`, for 0, 1, 2 and more than 2 tabs, on mobile and desktop. | Recorded in QA | must |

## Risks And Trade-Offs

| Item | Impact | Notes |
|---|---|---|
| Slug collision (medium) | Title, `+N`, badge and breadcrumb song link may open another artist's song | Backend bug, out of scope; tab links use ids |
| Not-found status (low) | `loading.tsx` streams the tab page, so a missing tab can answer HTTP 200 instead of 404 | OQ-1 |
| Prefetch (low) | Up to 4 links per row (title, 2 tabs, `+N`), 3 distinct targets | OQ-6 |
| 56px areas versus compact look (low) | Rows may grow taller | OQ-5 |
| Narrow mobile width (low) | Two long labels plus `+N` may not fit one line | AC-A3 allows wrapping |
| URL update rate (low) | Browsers may throttle or reject very frequent history updates | Typing must keep working; design settles |

## Open Questions And Decisions

| Item | Why It Matters | Needed Before | Status |
|---|---|---|---|
| OQ-1 (user) Accept HTTP 200 with `noindex` for missing tabs, a side effect of D4? Recommended: accept; artist and song pages already have `loading.tsx`. Alternative: check existence before streaming, which adds scope | Status code seen by crawlers and monitoring | - | resolved: accepted (dec-spec) |
| OQ-2 Numbering order and labels when instruments differ or repeat | Deterministic labels | - | resolved: AC-T3 to AC-T5 |
| OQ-3 `+N` and empty state when count and `previewTabs` disagree | No misleading `+N` | - | resolved: AC-T7, AC-T8 |
| OQ-4 Breadcrumb versus header artist link | Duplicate navigation | - | resolved: header unchanged, both links stay (dec-proposal) |
| OQ-5 Link styled as button with 56px touch area and compact look | Button primitive has no link form | design | open |
| OQ-6 Prefetch policy for row links | Network load on long lists | design | open |
| OQ-7 Narrow mobile layout with two long labels plus `+N` | Clean wrapping within AC-A3 | design | open |
| OQ-8 How the initial `q` is read, so a load with `?q=` does not visibly flash the full list | Restore quality (AC-S9) | design | open |

## Approval Notes

- Scope, D1-D6 and the proposal are approved (`dec-scope`, `dec-d1` to `dec-d6`, `dec-proposal`).
- Spec approved by the user, accepting OQ-1 (`cp-spec-validation`, `dec-spec`).
