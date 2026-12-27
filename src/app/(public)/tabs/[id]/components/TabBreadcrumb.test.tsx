import type { ComponentProps } from 'react';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TabBreadcrumb } from './TabBreadcrumb';

vi.mock('next/link', () => ({
  default: ({ prefetch, ...props }: ComponentProps<'a'> & { prefetch?: boolean }) => (
    <a data-prefetch={String(prefetch)} {...props} />
  ),
}));

function renderBreadcrumb() {
  render(
    <TabBreadcrumb
      artist={{ name: 'The Band', slug: 'the-band' }}
      song={{ title: 'River', slug: 'river' }}
    />,
  );

  return screen.getByRole('navigation', { name: 'Breadcrumb' });
}

afterEach(cleanup);

describe('TabBreadcrumb', () => {
  it('links the artist and the song, without a query', () => {
    const nav = renderBreadcrumb();
    const link = (name: string) => within(nav).getByRole('link', { name });

    expect(link('The Band').getAttribute('href')).toBe('/artists/the-band');
    expect(link('River').getAttribute('href')).toBe('/songs/river');
    expect(within(nav).getAllByRole('link')).toHaveLength(2);
  });

  it('is an ordered list with the separator hidden and no current page', () => {
    const nav = renderBreadcrumb();

    expect(within(nav).getByRole('list').tagName).toBe('OL');
    expect(within(nav).getAllByRole('listitem')).toHaveLength(2);
    expect(within(nav).getByText('/').getAttribute('aria-hidden')).toBe('true');
    expect(nav.querySelector('[aria-current]')).toBeNull();
  });

  it('keeps the default prefetch', () => {
    const nav = renderBreadcrumb();

    const prefetch = within(nav)
      .getAllByRole('link')
      .map((item) => item.dataset.prefetch);
    expect(prefetch).toEqual(['undefined', 'undefined']);
  });
});
