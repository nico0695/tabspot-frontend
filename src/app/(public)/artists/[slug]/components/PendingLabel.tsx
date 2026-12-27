'use client';

import type { ReactNode } from 'react';
import { useLinkStatus } from 'next/link';
import styles from './PendingLabel.module.css';

interface PendingLabelProps {
  children: ReactNode;
  className?: string;
}

/** Dims the content of the enclosing link while its navigation is pending. */
export function PendingLabel({ children, className }: PendingLabelProps) {
  const { pending } = useLinkStatus();
  const cls = [className, pending && styles.pending].filter(Boolean).join(' ');

  return <span className={cls}>{children}</span>;
}
