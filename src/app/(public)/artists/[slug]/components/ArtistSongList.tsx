'use client';

import { useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import {
  SEARCH_STATUS_DELAY_MS,
  SEARCH_URL_SYNC_MS,
  SONG_SEARCH_MIN_SONGS,
  SONG_SEARCH_PARAM,
} from '@/features/catalog/catalog.constants';
import type { ArtistSong } from '@/features/catalog/catalog.types';
import { filterSongs, getSearchParamValue } from '@/features/catalog/catalog.utils';
import { useDebounce } from '@/hooks/useDebounce';
import { useSearchParamText } from '@/hooks/useSearchParamText';
import { ArtistSongRow } from './ArtistSongRow';
import pageStyles from '../page.module.css';
import styles from './ArtistSongList.module.css';

interface ArtistSongListProps {
  songs: ArtistSong[];
}

export function ArtistSongList({ songs }: ArtistSongListProps) {
  const { text, setText, clear, flush } = useSearchParamText({
    param: SONG_SEARCH_PARAM,
    toParamValue: getSearchParamValue,
    delayMs: SEARCH_URL_SYNC_MS,
  });
  const inputRef = useRef<HTMLInputElement>(null);

  const searchEnabled = songs.length >= SONG_SEARCH_MIN_SONGS;
  const query = searchEnabled ? getSearchParamValue(text) : '';
  const visibleSongs = filterSongs(songs, query);

  let status = `Showing all ${songs.length} songs`;
  if (query) {
    status = visibleSongs.length
      ? `${visibleSongs.length} of ${songs.length} songs`
      : 'No songs match your search';
  }
  // Delayed so that screen readers do not get one announcement per keystroke.
  const announcement = useDebounce(status, SEARCH_STATUS_DELAY_MS);

  const handleClear = () => {
    clear();
    inputRef.current?.focus();
  };

  return (
    <>
      <h2 className={pageStyles.songsHeading}>
        Songs{' '}
        <span className={pageStyles.songsCount}>
          ({query ? `${visibleSongs.length} of ${songs.length}` : songs.length})
        </span>
      </h2>

      {searchEnabled && (
        <>
          <Input
            ref={inputRef}
            variant="search"
            className={styles.search}
            aria-label="Search songs"
            placeholder="Search songs..."
            value={text}
            onChange={(event) => setText(event.target.value)}
            onBlur={flush}
          />
          <p role="status" className={styles.visuallyHidden}>
            {announcement}
          </p>
        </>
      )}

      {visibleSongs.length === 0 ? (
        <EmptyState
          className={styles.noMatch}
          title="No songs match your search"
          description="Try another title."
          action={
            <Button variant="secondary" className={styles.clearButton} onClick={handleClear}>
              Clear search
            </Button>
          }
        />
      ) : (
        <ul className={styles.list}>
          {visibleSongs.map((song) => (
            <ArtistSongRow key={song.id} song={song} />
          ))}
        </ul>
      )}
    </>
  );
}
