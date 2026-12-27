import type { ComponentProps } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ArtistSong, ArtistSongPreviewTab } from '@/features/catalog/catalog.types';
import { ArtistSongRow } from './ArtistSongRow';

vi.mock('next/link', () => ({
  default: ({ prefetch, ...props }: ComponentProps<'a'> & { prefetch?: boolean }) => (
    <a data-prefetch={String(prefetch)} {...props} />
  ),
  useLinkStatus: () => ({ pending: false }),
}));

const chords: ArtistSongPreviewTab = { id: 't1', tabType: 'CHORDS', instrument: 'GUITAR' };
const tab: ArtistSongPreviewTab = { id: 't2', tabType: 'TAB', instrument: 'BASS' };
const mixed: ArtistSongPreviewTab = { id: 't3', tabType: 'MIXED', instrument: 'PIANO' };

function renderRow(overrides: Partial<ArtistSong> = {}) {
  const song: ArtistSong = {
    id: 's1',
    title: 'River',
    slug: 'river',
    subtitle: null,
    releaseYear: null,
    publishedTabCount: 0,
    ...overrides,
  };

  return render(
    <ul>
      <ArtistSongRow song={song} />
    </ul>,
  );
}

const link = (name: string | RegExp) => screen.getByRole('link', { name });
const hrefs = () => screen.getAllByRole('link').map((item) => item.getAttribute('href'));

afterEach(cleanup);

describe('ArtistSongRow', () => {
  it('links the title and subtitle to the song and shows the year', () => {
    renderRow({ subtitle: 'Live version', releaseYear: 1998 });

    expect(link(/River\s*Live version/).getAttribute('href')).toBe('/songs/river');
    expect(screen.getByText('1998')).toBeDefined();
  });

  it.each([
    ['absent', undefined],
    ['empty', []],
  ])('shows "No tabs yet", not as a link, when previewTabs is %s and count is 0', (_, tabs) => {
    renderRow({ previewTabs: tabs });

    expect(screen.getByText('No tabs yet').closest('a')).toBeNull();
    expect(hrefs()).toEqual(['/songs/river']);
  });

  it.each([
    ['absent', undefined, 1, '1 tab'],
    ['empty', [], 1, '1 tab'],
    ['absent', undefined, 3, '3 tabs'],
    ['empty', [], 3, '3 tabs'],
  ])(
    'links a count badge to the song when previewTabs is %s (count %i)',
    (_, tabs, count, text) => {
      renderRow({ previewTabs: tabs, publishedTabCount: count });

      const badge = link(`${text}, River`);
      expect(badge.textContent).toBe(text);
      expect(badge.getAttribute('href')).toBe('/songs/river');
      expect(screen.queryByText('No tabs yet')).toBeNull();
    },
  );

  it('links a single tab with no +N', () => {
    renderRow({ previewTabs: [chords], publishedTabCount: 1 });

    expect(link('Chords, River').getAttribute('href')).toBe('/tabs/t1');
    expect(hrefs()).toEqual(['/songs/river', '/tabs/t1']);
  });

  it('links two tabs in received order', () => {
    renderRow({ previewTabs: [chords, tab], publishedTabCount: 2 });

    expect(link('Chords, River').textContent).toBe('Chords');
    expect(link('Tab, River').textContent).toBe('Tab');
    expect(hrefs()).toEqual(['/songs/river', '/tabs/t1', '/tabs/t2']);
  });

  it('shows at most two tabs and links +N to the song', () => {
    renderRow({ previewTabs: [chords, tab, mixed], publishedTabCount: 5 });

    expect(link('+3 more tabs, River').textContent).toBe('+3');
    expect(hrefs()).toEqual(['/songs/river', '/tabs/t1', '/tabs/t2', '/songs/river']);
    expect(screen.queryByRole('link', { name: 'Mixed, River' })).toBeNull();
  });

  it('names a single extra tab in the singular', () => {
    renderRow({ previewTabs: [chords, tab], publishedTabCount: 3 });

    expect(link('+1 more tab, River').textContent).toBe('+1');
  });

  it('shows the received tabs, without +N, when the count is lower', () => {
    renderRow({ previewTabs: [chords, tab], publishedTabCount: 0 });

    expect(hrefs()).toEqual(['/songs/river', '/tabs/t1', '/tabs/t2']);
    expect(screen.queryByText('No tabs yet')).toBeNull();
  });

  it('nests no interactive elements, keeps the row inert and disables prefetch', () => {
    const { container } = renderRow({ previewTabs: [chords, tab], publishedTabCount: 4 });

    expect(container.querySelector('a a, a button, button a')).toBeNull();
    expect(screen.getByRole('listitem').closest('a')).toBeNull();
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(4);
    expect(links.map((item) => item.dataset.prefetch)).toEqual([
      'false',
      'false',
      'false',
      'false',
    ]);
  });
});
