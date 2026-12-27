# Design

## Routing Digest

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite
- digest_summary: Pure functions in `features/catalog` decide labels, counts and matches; three small route components render rows; one hook owns the search text and mirrors it to `?q=`; the tab page gets a breadcrumb and `loading.tsx`.
- affected_areas_digest: artist and tab routes, `catalog.{types,constants,utils}`, new `useSearchParamText` hook, one additive `ref` type on `Input`.
- interfaces_digest: optional `ArtistSong.previewTabs`; no API or dependency change. OQ-5 to OQ-8 resolved; OQ-9 resolved: navbar overflow goes to a separate change.

## Summary

- change_name: artist-songs-ux
- objective: new-feature
- route: continue-lite

Claims marked (spike) were checked in Chromium against a production build of a throwaway prototype outside the repo, with a mock backend.

## Design Overview

- **Rows (OQ-5).** `<ul>` of `<li>`; the row is not a link. Order in DOM and on screen: title link (title and subtitle), year, actions. Each action is a transparent link area of at least 56x56px that centers a pill about 38px high. Row height is 57px on desktop (spike).
- **Search (OQ-8).** Local text state is the source of truth; filtering is synchronous on every keystroke. The URL is a delayed mirror and never writes back into the text, except on `popstate`.
- **Prefetch (OQ-6).** `prefetch={false}` on all row links, plus `useLinkStatus` to dim the clicked label at once. The breadcrumb keeps default prefetch.
- **Tab page.** Breadcrumb component above the unchanged header; `loading.tsx` with the centered `Spinner`. No own `not-found.tsx`: the default 404 text still shows, with status 200 and `noindex` (spike).

## Affected Areas

| Path Or Module | Planned Change | Risk |
|---|---|---|
| `src/features/catalog/catalog.types.ts` | Add `ArtistSongPreviewTab`, `TabLinkItem`, `SongTabSummary`; optional `previewTabs` | low |
| `src/features/catalog/catalog.constants.ts` (new) | `SONG_SEARCH_PARAM = 'q'`, `SONG_SEARCH_MIN_SONGS = 10`, `MAX_PREVIEW_TABS = 2`, `SEARCH_URL_SYNC_MS = 600`, `SEARCH_STATUS_DELAY_MS = 500` | low |
| `src/features/catalog/catalog.utils.ts` + test (new) | Pure functions below | low |
| `src/hooks/useSearchParamText.ts` + test (new) | Text state and URL mirror | medium |
| `src/components/ui/Input/Input.tsx` | Type only: `ref?: Ref<HTMLInputElement>` in `InputProps`. React 19 already passes it through `...rest`; no visual or runtime change | low |
| `src/app/(public)/artists/[slug]/ArtistDetailClient.tsx`, `page.module.css` | Keep header and the zero-songs empty state; delegate the rest; drop row styles | low |
| `src/app/(public)/artists/[slug]/components/` (new) | `ArtistSongList.tsx` (heading, input, live region, list, no-match state), `ArtistSongRow.tsx`, `SongActionLink.tsx`, `PendingLabel.tsx`, with CSS Modules and tests | low |
| `src/app/(public)/tabs/[id]/TabDetailClient.tsx`, `page.module.css` | Replace `Back`; remove `.backLink`; add `.center` | low |
| `src/app/(public)/tabs/[id]/components/TabBreadcrumb.tsx` + css + test (new), `loading.tsx` (new) | Breadcrumb, loading state | low |

Route components follow the flat `{route}/components/` convention, without barrels.

## Interfaces, Data, And State

### Pure functions (`catalog.utils.ts`)

| Signature | Rule |
|---|---|
| `collapseWhitespace(value: string): string` | Trim; `\s+` to one space |
| `normalizeSearchText(value: string): string` | Collapse, lower case, NFD, remove U+0300-U+036F, NFC. The narrow range and final NFC keep Hangul and other scripts intact |
| `getSearchParamValue(text: string): string` | Collapsed text, or `''` when `normalizeSearchText` is blank |
| `filterSongs(songs: ArtistSong[], query: string): ArtistSong[]` | `includes` on title or subtitle separately; same order; blank query returns `songs` |
| `formatEnumLabel(value: string \| null \| undefined, fallback: string): string` | Split on space, `_`, `-`; capitalize. Fallbacks: `Tab` (type), `Other` (instrument). Known values need no label map |
| `getSongTabSummary(song: ArtistSong): SongTabSummary` | `{ links: TabLinkItem[]; remaining: number }`; `TabLinkItem = { id: string; label: string }`. Compares formatted labels, so two shown labels are never equal |
| `formatTabCount(count: number): string` | `1 tab`, `N tabs` |

### Hook

`useSearchParamText({ param, toParamValue, delayMs }): { text; setText(next); clear(); flush() }`

- **Initial value:** lazy `useState` from `useSearchParams().get(param)`. The route is dynamic, so the server HTML already has the input value, heading and filtered rows: no flash (spike). `page.tsx` is unchanged.
- **`setText`:** updates state, stores the pending value in a ref, restarts a 600ms timer that calls `flush`. `clear` empties the text and flushes at once.
- **`flush`:** takes and cancels the pending value. Does nothing if none, or if `window.location.pathname` differs from `usePathname()` (so another route's URL is never written).
- **Write:** copy `window.location.search`, set or delete only `param`, skip if unchanged, then call `window.history.replaceState(null, '', pathname + search + hash)` in `try/catch`. `null` with an explicit URL is the documented form: Next copies its internal state and updates `useSearchParams`. No server request, no history entry (spike).
- **When it flushes:** timer; input `onBlur`; a `window` capture-phase `click` listener. The listener runs before any `Link` handler and also covers the navbar, keyboard Enter and touch devices that do not blur. Typing and clicking at once keeps `q` on return, and return needs no request (spike).
- **`popstate`:** cancel the pending value; if the path is still ours, set the text from the URL. Unmount cancels without writing. State is set only in event callbacks, so `react-hooks` lint passes (spike).
- **Activity:** only used by Next when `cacheComponents` is on; it is off here. Going back remounts and reads `q` from the URL.

**Why 600ms.** Next itself makes a second native `replaceState` per sync (`HistoryUpdater`), so each sync costs 2 calls (spike). 600ms caps timed syncs at 100 calls per 30s, Safari's stricter limit. `try/catch` alone is not enough: if the browser rejects the call, Next's own second call throws during commit and the error page replaces the app (spike). The rate cap is the real protection. `useDebounce` cannot be flushed, so it is not used for the URL.

### Components

- `ArtistSongList({ songs })`, `ArtistSongRow({ song })`, `PendingLabel({ children, className })`.
- `SongActionLink({ href, label, accessibleName, variant: 'tab' | 'more' })`; `more` serves `+N` and the count badge.
- `TabBreadcrumb({ artist: { name, slug }, song: { title, slug } })`.
- All components are declared at module level and rows are keyed by song id. A component created during render remounts the links on `flush`, and the click is lost (spike).

### Accessibility

- Names: `{label}, {title}`; `+1 more tab, {title}` when N is 1, `+{N} more tabs, {title}` otherwise; `{N} tabs, {title}`; input `Search songs`; button `Clear search`.
- Live region: a persistent visually hidden `role="status"`, only when search is enabled: `3 of 48 songs`, `No songs match your search`, `Showing all 48 songs`. Its text goes through `useDebounce` (500ms) to avoid one announcement per key.
- Breadcrumb: `<nav aria-label="Breadcrumb"><ol>`, `/` separators with `aria-hidden`, no `aria-current`.

### CSS

- Pill: background `--accent-ctrl-soft`, border `--border-strong`, text `--text`, `--fs-sm`, padding `--space-1`/`--space-2`. `more`: transparent, text `--text-2`. `No tabs yet` uses `--text-2`, because `--text-3` fails AA in dark.

| Contrast on `--bg` | Dark | Light |
|---|---|---|
| `--text` on pill | 12.5 | 13.6 |
| `--text-2` (`more`, `No tabs yet`) | 7.3 | 7.2 |
| `--accent-ctrl` focus outline | 3.2 | 8.3 |
| Rejected: `--accent-ctrl-strong` on pill | 3.5 | 4.4 |

- Focus: action links draw the outline on the pill; title and breadcrumb links on their own box; the input on its wrapper (`:focus-within`). No `overflow: hidden` on ancestors. On a hovered row (`--surface`) the dark outline contrast is 2.9; this is the mandated token.
- 56px input: a local class on the `Input` wrapper with `.search input { min-height: 56px }`. 56px button: `.noMatch .clearButton { min-height: 56px }`; the parent selector makes it win over `Button` regardless of CSS order. No other use changes. 56px is written literally, as elsewhere in the repo, because no token exists.
- Mobile (OQ-7), `max-width: 768px`: the row wraps; title and year on line 1, actions at 100% width on line 2. Row and pill inline padding drop to `--space-1`. At 320px, `Chords · Guitar` and `Chords · Ukulele` fit one line; `+N` wraps below when needed. Rows are 113px, no small or overlapping areas, no overflow in `main` (spike, normal-length titles; QA covers long ones). `overflow-wrap: anywhere`, never truncate.

### Test strategy

| Level | Covers |
|---|---|
| Unit, `catalog.utils.test.ts` | AC-T2 to T7, S2 to S6, Q2 |
| Hook test, fake timers, mocked `next/navigation` | AC-S7; delay, flush on click and blur, other params and hash kept, no write on another path or after unmount, `popstate`, sync throw caught |
| Component tests | AC-T1, T8, T9, S1, S10 to S12, P1, P2, A4 |
| Ad hoc Playwright, production build, mock backend (not committed) | AC-S5, S7 to S9, P3, P4 (delayed and 404 responses), A1 to A3, A5 (both themes), Q3; 320px and 1280px, with long titles and labels. For AC-S8, record requests only after load, because the navbar prefetches |
| Commands | AC-Q1 |

## Alternatives And Trade-Offs

| Option | Decision | Why |
|---|---|---|
| Default prefetch on rows | Rejected | Filtering brings new rows into view, so typing would send requests (breaks AC-S8); each request also passes `proxy.ts` and, for signed-in users, `getUser` |
| Prefetch on hover | Rejected | Rows move under a resting pointer while typing, so AC-S8 can still break; little gain on touch. Cost of our choice: the spinner appears after one server round trip; the label dims meanwhile |
| URL as source of truth, `router.replace`, or controlled by `useSearchParams` | Rejected | Loses trailing spaces, lags typing, or requests the server |
| `searchParams` prop in `page.tsx` | Rejected | No gain; the hook already works on the server render |
| Passing Next's private `__NA` state to avoid the second call | Rejected | Relies on internals and leaves the router URL stale |
| Flush on unmount or in each row link | Rejected | Unmount is after the URL changed; per-link misses the navbar |
| New `Button` link form or `Input` size | Rejected | Changes shared primitives for one screen |
| Taller pills (56px visible) | Rejected | Heavy look; the touch area is the same |

## Open Technical Questions

| Item | Why It Matters | Needed Before | Status |
|---|---|---|---|
| OQ-9 (user) The logged-out navbar already overflows below about 445px on every public page (spike). Recommended: AC-A3 covers page content (`main`), navbar fixed in a separate change. Alternative: include the navbar here, which adds scope | Page-level overflow at 320px cannot pass otherwise | - | resolved: recommended option accepted (dec-design) |

OQ-5 to OQ-8 are resolved above. No other question is open. Accepted limits: leaving by keyboard shortcut within 600ms of typing loses the last keystrokes from `q`; typing again while a page is loading can cancel that navigation.

## Approval Notes

Approved by the user (`cp-design-validation`, `dec-design`), with no play icon on the pills. User-visible choices:

1. Only the title, pills, `+N` and badge are clickable; the row keeps its hover background.
2. Tab pills are softly blue; `+N` and `N tabs` are outlined.
3. On phones, rows with tabs grow to about 113px.
4. A clicked link dims at once; the loading screen follows the first server response.
5. `q` appears in the address bar about 0.6s after typing stops; the list filters instantly.
6. Copy: placeholder `Search songs...`, `No songs match your search`, `Try another title.`, `Clear search`, `No tabs yet`.
