import Link from 'next/link';
import { PendingLabel } from './PendingLabel';
import styles from './SongActionLink.module.css';

interface SongActionLinkProps {
  href: string;
  label: string;
  accessibleName: string;
  variant: 'tab' | 'more';
}

export function SongActionLink({ href, label, accessibleName, variant }: SongActionLinkProps) {
  return (
    <Link href={href} prefetch={false} className={styles.link} aria-label={accessibleName}>
      <PendingLabel className={`${styles.pill} ${styles[variant]}`}>{label}</PendingLabel>
    </Link>
  );
}
