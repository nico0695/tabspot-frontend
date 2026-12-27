import Link from 'next/link';
import styles from './TabBreadcrumb.module.css';

interface TabBreadcrumbProps {
  artist: { name: string; slug: string };
  song: { title: string; slug: string };
}

export function TabBreadcrumb({ artist, song }: TabBreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className={styles.list}>
        <li className={styles.item}>
          <Link href={`/artists/${artist.slug}`} className={styles.link}>
            {artist.name}
          </Link>
        </li>
        <li className={styles.item}>
          <span aria-hidden="true" className={styles.separator}>
            /
          </span>
          <Link href={`/songs/${song.slug}`} className={styles.link}>
            {song.title}
          </Link>
        </li>
      </ol>
    </nav>
  );
}
