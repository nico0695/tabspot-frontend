import Link from 'next/link';
import type { ArtistSong } from '@/features/catalog/catalog.types';
import { formatTabCount, getSongTabSummary } from '@/features/catalog/catalog.utils';
import { PendingLabel } from './PendingLabel';
import { SongActionLink } from './SongActionLink';
import styles from './ArtistSongRow.module.css';

interface ArtistSongRowProps {
  song: ArtistSong;
}

export function ArtistSongRow({ song }: ArtistSongRowProps) {
  const { links, remaining } = getSongTabSummary(song);
  const songHref = `/songs/${song.slug}`;
  const tabCount = formatTabCount(song.publishedTabCount);

  return (
    <li className={styles.row}>
      <Link href={songHref} prefetch={false} className={styles.titleLink}>
        <PendingLabel className={styles.info}>
          <span className={styles.title}>{song.title}</span>
          {song.subtitle && <span className={styles.subtitle}>{song.subtitle}</span>}
        </PendingLabel>
      </Link>

      {song.releaseYear && <span className={styles.year}>{song.releaseYear}</span>}

      <div className={styles.actions}>
        {links.map((link) => (
          <SongActionLink
            key={link.id}
            href={`/tabs/${link.id}`}
            label={link.label}
            accessibleName={`${link.label}, ${song.title}`}
            variant="tab"
          />
        ))}
        {remaining > 0 && (
          <SongActionLink
            href={songHref}
            label={`+${remaining}`}
            accessibleName={`+${remaining} more ${remaining === 1 ? 'tab' : 'tabs'}, ${song.title}`}
            variant="more"
          />
        )}
        {links.length === 0 &&
          (song.publishedTabCount > 0 ? (
            <SongActionLink
              href={songHref}
              label={tabCount}
              accessibleName={`${tabCount}, ${song.title}`}
              variant="more"
            />
          ) : (
            <span className={styles.noTabs}>No tabs yet</span>
          ))}
      </div>
    </li>
  );
}
