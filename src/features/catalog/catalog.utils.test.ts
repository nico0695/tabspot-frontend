import { describe, expect, it } from 'vitest';
import type { ArtistSong, ArtistSongPreviewTab } from './catalog.types';
import {
  collapseWhitespace,
  filterSongs,
  formatEnumLabel,
  formatTabCount,
  getSearchParamValue,
  getSongTabSummary,
  normalizeSearchText,
} from './catalog.utils';

// Escaped on purpose, so editors cannot change the Unicode form under test.
const COMPOSED = 'coraz\u00f3n';
const DECOMPOSED = 'corazo\u0301n';

function song(overrides: Partial<ArtistSong> = {}): ArtistSong {
  return {
    id: 'song',
    title: 'Title',
    slug: 'title',
    subtitle: null,
    releaseYear: null,
    publishedTabCount: 0,
    ...overrides,
  };
}

function tab(id: string, tabType = 'CHORDS', instrument = 'GUITAR'): ArtistSongPreviewTab {
  return { id, tabType, instrument };
}

const ids = (songs: ArtistSong[]) => songs.map((item) => item.id);

const labels = (previewTabs: ArtistSongPreviewTab[]) =>
  getSongTabSummary(song({ previewTabs, publishedTabCount: previewTabs.length })).links.map(
    (link) => link.label,
  );

describe('search text', () => {
  it('collapses inner whitespace runs and trims the edges', () => {
    expect(collapseWhitespace('  la \t\n  casa  ')).toBe('la casa');
  });

  it('ignores case and diacritics in composed and decomposed forms', () => {
    expect(normalizeSearchText(COMPOSED.toUpperCase())).toBe('corazon');
    expect(normalizeSearchText(DECOMPOSED)).toBe('corazon');
  });

  it('keeps Hangul composed', () => {
    expect(normalizeSearchText('\ud55c\uae00')).toBe('\ud55c\uae00');
  });

  it('gives the param the collapsed text with its original case and accents', () => {
    expect(getSearchParamValue(`  Mi   ${COMPOSED} `)).toBe(`Mi ${COMPOSED}`);
  });

  it('gives no param value for a blank query', () => {
    expect(getSearchParamValue('')).toBe('');
    expect(getSearchParamValue(' \t ')).toBe('');
    expect(getSearchParamValue('\u0301')).toBe('');
  });
});

describe('filterSongs', () => {
  it('matches a contiguous substring of the title or the subtitle, keeping song order', () => {
    const songs = [
      song({ id: 'a', title: 'Zamba azul' }),
      song({ id: 'b', title: 'Otra', subtitle: 'En vivo azul' }),
      song({ id: 'c', title: 'Nada' }),
      song({ id: 'd', title: 'Azul' }),
    ];

    expect(ids(filterSongs(songs, 'AZUL'))).toEqual(['a', 'b', 'd']);
    expect(filterSongs(songs, 'zamba vivo')).toEqual([]);
  });

  it('never matches across title and subtitle', () => {
    const songs = [song({ title: 'Blue', subtitle: 'Moon' })];

    expect(filterSongs(songs, 'blue moon')).toEqual([]);
    expect(filterSongs(songs, 'emo')).toEqual([]);
  });

  it('ignores accents in both directions', () => {
    const songs = [
      song({ id: 'composed', title: COMPOSED }),
      song({ id: 'decomposed', title: 'Otra', subtitle: DECOMPOSED }),
      song({ id: 'plain', title: 'Corazon' }),
    ];
    const all = ['composed', 'decomposed', 'plain'];

    expect(ids(filterSongs(songs, 'corazon'))).toEqual(all);
    expect(ids(filterSongs(songs, COMPOSED))).toEqual(all);
    expect(ids(filterSongs(songs, DECOMPOSED))).toEqual(all);
  });

  it('collapses whitespace in the query and in the fields', () => {
    const songs = [song({ title: '  La   casa ' })];

    expect(filterSongs(songs, ' la \t casa ')).toHaveLength(1);
  });

  it('returns the full list for a blank query', () => {
    const songs = [song({ id: 'a' }), song({ id: 'b' })];

    expect(filterSongs(songs, '   ')).toBe(songs);
  });

  it('is safe with a null subtitle', () => {
    expect(filterSongs([song({ title: 'Uno', subtitle: null })], 'null')).toEqual([]);
  });

  it.each(['.*', '(', '%', '&', '#', '+'])('treats %s literally', (query) => {
    const songs = [
      song({ id: 'plain', title: 'Plain title' }),
      song({ id: 'special', title: `Before ${query} after` }),
    ];

    expect(ids(filterSongs(songs, query))).toEqual(['special']);
  });
});

describe('formatEnumLabel', () => {
  it.each([
    ['CHORDS', 'Chords'],
    ['POWER_TAB', 'Power Tab'],
    ['bass-guitar', 'Bass Guitar'],
    [' __slide   GUITAR_ ', 'Slide Guitar'],
  ])('renders %j as %j', (value, expected) => {
    expect(formatEnumLabel(value, 'Tab')).toBe(expected);
  });

  it.each(['', '_-_', null, undefined])('falls back for %j', (value) => {
    expect(formatEnumLabel(value, 'Other')).toBe('Other');
  });
});

describe('getSongTabSummary', () => {
  it('gives no links and no remainder without preview tabs', () => {
    const empty = { links: [], remaining: 0 };

    expect(getSongTabSummary(song({ publishedTabCount: 4 }))).toEqual(empty);
    expect(getSongTabSummary(song({ previewTabs: [], publishedTabCount: 4 }))).toEqual(empty);
  });

  it('labels a single tab with its type only', () => {
    expect(labels([tab('1', 'MIXED', 'BASS')])).toEqual(['Mixed']);
  });

  it('labels tabs of different types with the type only', () => {
    expect(labels([tab('1', 'CHORDS', 'GUITAR'), tab('2', 'TAB', 'UKULELE')])).toEqual([
      'Chords',
      'Tab',
    ]);
  });

  it('adds the instrument when the type repeats', () => {
    expect(labels([tab('1', 'CHORDS', 'GUITAR'), tab('2', 'CHORDS', 'UKULELE')])).toEqual([
      'Chords · Guitar',
      'Chords · Ukulele',
    ]);
  });

  it('numbers tabs with the same type and instrument in received order', () => {
    expect(getSongTabSummary(song({ previewTabs: [tab('newer'), tab('older')] })).links).toEqual([
      { id: 'newer', label: 'Chords 1' },
      { id: 'older', label: 'Chords 2' },
    ]);
  });

  it('compares formatted labels, so shown labels are never equal', () => {
    expect(labels([tab('1', 'CHORDS', 'GUITAR'), tab('2', 'chords', 'guitar')])).toEqual([
      'Chords 1',
      'Chords 2',
    ]);
  });

  it('shows only the first two tabs received', () => {
    const summary = getSongTabSummary(
      song({
        previewTabs: [tab('1', 'TAB'), tab('2', 'MIXED'), tab('3', 'TAB')],
        publishedTabCount: 3,
      }),
    );

    expect(summary).toEqual({
      links: [
        { id: '1', label: 'Tab' },
        { id: '2', label: 'Mixed' },
      ],
      remaining: 1,
    });
  });

  it('renders unknown and empty enum values as readable text', () => {
    expect(labels([tab('1', 'POWER_TAB'), tab('2', '')])).toEqual(['Power Tab', 'Tab']);
    expect(labels([tab('1', 'CHORDS', ''), tab('2', 'CHORDS', 'LAP_STEEL')])).toEqual([
      'Chords · Other',
      'Chords · Lap Steel',
    ]);
  });

  it.each([
    { publishedTabCount: 7, remaining: 5 },
    { publishedTabCount: 2, remaining: 0 },
    { publishedTabCount: 1, remaining: 0 },
    { publishedTabCount: 0, remaining: 0 },
  ])(
    'leaves $remaining remaining for a count of $publishedTabCount with two shown',
    ({ publishedTabCount, remaining }) => {
      const summary = getSongTabSummary(
        song({ previewTabs: [tab('1'), tab('2')], publishedTabCount }),
      );

      expect(summary.links).toHaveLength(2);
      expect(summary.remaining).toBe(remaining);
    },
  );
});

describe('formatTabCount', () => {
  it('uses the singular only for one', () => {
    expect(formatTabCount(1)).toBe('1 tab');
    expect(formatTabCount(2)).toBe('2 tabs');
    expect(formatTabCount(0)).toBe('0 tabs');
  });
});
