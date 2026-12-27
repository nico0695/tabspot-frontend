import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import styles from './PendingLabel.module.css';
import { PendingLabel } from './PendingLabel';

const status = vi.hoisted(() => ({ pending: false }));

vi.mock('next/link', () => ({ useLinkStatus: () => status }));

afterEach(cleanup);

describe('PendingLabel', () => {
  it.each([true, false])('dims its content only while pending (pending: %s)', (pending) => {
    status.pending = pending;

    render(<PendingLabel className="pill">Chords</PendingLabel>);

    const label = screen.getByText('Chords');
    expect(label.classList.contains('pill')).toBe(true);
    expect(styles.pending).toBeTruthy();
    expect(label.classList.contains(styles.pending)).toBe(pending);
  });
});
