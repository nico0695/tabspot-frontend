import type { ComponentProps } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ArtistSong } from '@/features/catalog/catalog.types';
import { ArtistDetailClient } from '../ArtistDetailClient';
import { ArtistSongList } from './ArtistSongList';

const PATH = '/artists/some-band';

vi.mock('next/navigation', () => ({
  usePathname: () => '/artists/some-band',
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

vi.mock('next/link', () => ({
  default: ({ prefetch, ...props }: ComponentProps<'a'> & { prefetch?: boolean }) => (
    <a data-prefetch={String(prefetch)} {...props} />
  ),
  useLinkStatus: () => ({ pending: false }),
}));

function makeSongs(count: number): ArtistSong[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `s${index + 1}`,
    title: index === 0 ? 'Corazón' : `Song ${index + 1}`,
    slug: `song-${index + 1}`,
    subtitle: null,
    releaseYear: null,
    publishedTabCount: 0,
  }));
}

function renderList(count: number, url = PATH) {
  window.history.replaceState(null, '', url);
  return render(<ArtistSongList songs={makeSongs(count)} />);
}

const input = () => screen.getByRole<HTMLInputElement>('searchbox', { name: 'Search songs' });
const type = (value: string) => fireEvent.change(input(), { target: { value } });
const heading = (name: string) => screen.getByRole('heading', { level: 2, name });
const titles = () => screen.queryAllByRole('listitem').map((item) => item.querySelector('a'));
const statusText = () => screen.getByRole('status').textContent;
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ArtistSongList', () => {
  it('has no search with 9 songs and ignores ?q=', () => {
    renderList(9, `${PATH}?q=corazon`);

    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    expect(heading('Songs (9)')).toBeDefined();
    expect(titles()).toHaveLength(9);
  });

  it('has a search with 10 songs, a plain heading and a status present beforehand', () => {
    renderList(10);

    expect(input().value).toBe('');
    expect(heading('Songs (10)')).toBeDefined();
    expect(statusText()).toBe('Showing all 10 songs');
    expect(titles()).toHaveLength(10);
  });

  it('filters while typing and keeps the input when few results remain', () => {
    renderList(10);

    type('corazon');

    expect(heading('Songs (1 of 10)')).toBeDefined();
    expect(titles().map((item) => item?.textContent)).toEqual(['Corazón']);
    expect(input().value).toBe('corazon');
  });

  it('shows N of M when every song matches, and a plain heading for a blank query', () => {
    renderList(10);

    type('o');
    expect(heading('Songs (10 of 10)')).toBeDefined();

    type('   ');
    expect(heading('Songs (10)')).toBeDefined();
    expect(input().value).toBe('   ');
  });

  it('starts filtered from ?q=', () => {
    renderList(10, `${PATH}?q=corazon`);

    expect(input().value).toBe('corazon');
    expect(heading('Songs (1 of 10)')).toBeDefined();
    expect(titles()).toHaveLength(1);
  });

  it('keeps the same row elements across filtering and URL sync', () => {
    renderList(10);
    const first = titles()[0];

    type('corazon');
    wait(600);

    expect(window.location.search).toBe('?q=corazon');
    expect(titles()[0]).toBe(first);
  });

  it('writes the URL when the input loses focus', () => {
    renderList(10);

    type('song ');
    expect(window.location.search).toBe('');
    fireEvent.blur(input());

    expect(window.location.search).toBe('?q=song');
    expect(input().value).toBe('song ');
  });

  it('announces the count after a delay without moving focus', () => {
    renderList(10);
    act(() => input().focus());

    type('corazon');
    expect(statusText()).toBe('Showing all 10 songs');
    wait(500);
    expect(statusText()).toBe('1 of 10 songs');

    type('zzz');
    wait(500);
    expect(statusText()).toBe('No songs match your search');

    type('');
    wait(500);
    expect(statusText()).toBe('Showing all 10 songs');
    expect(document.activeElement).toBe(input());
  });

  it('restores the list, removes q and focuses the input on clear', () => {
    renderList(10, `${PATH}?q=zzz`);

    expect(heading('Songs (0 of 10)')).toBeDefined();
    expect(screen.queryByRole('list')).toBeNull();
    expect(screen.getByText('Try another title.')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(input().value).toBe('');
    expect(document.activeElement).toBe(input());
    expect(window.location.search).toBe('');
    expect(heading('Songs (10)')).toBeDefined();
    expect(titles()).toHaveLength(10);
    expect(screen.queryByRole('button', { name: 'Clear search' })).toBeNull();
  });
});

describe('ArtistDetailClient', () => {
  it('keeps the empty state for an artist without songs', () => {
    render(
      <ArtistDetailClient
        artist={{ id: 'a1', name: 'Some Band', slug: 'some-band', sortName: 'Some', songs: [] }}
      />,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Some Band' })).toBeDefined();
    expect(heading('Songs (0)')).toBeDefined();
    expect(screen.getByText('No songs available yet')).toBeDefined();
    expect(screen.queryByRole('searchbox')).toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
  });
});
