'use client';

import { EmptyState } from '@/components/ui/EmptyState';
import type { ArtistDetail } from '@/features/catalog/catalog.types';
import { ArtistSongList } from './components/ArtistSongList';
import styles from './page.module.css';

interface ArtistDetailClientProps {
  artist: ArtistDetail;
}

export function ArtistDetailClient({ artist }: ArtistDetailClientProps) {
  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>{artist.name}</h1>
      </div>

      <div className={styles.songsSection}>
        {artist.songs.length === 0 ? (
          <>
            <h2 className={styles.songsHeading}>
              Songs <span className={styles.songsCount}>(0)</span>
            </h2>
            <EmptyState
              title="No songs available yet"
              description="This artist doesn't have any songs listed."
            />
          </>
        ) : (
          <ArtistSongList songs={artist.songs} />
        )}
      </div>
    </div>
  );
}
