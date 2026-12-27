import { MAX_PREVIEW_TABS } from './catalog.constants';
import type { ArtistSong, SongTabSummary } from './catalog.types';

export function collapseWhitespace(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

export function normalizeSearchText(value: string): string {
  // Only the Latin combining range is stripped; NFC recomposes Hangul and other scripts.
  return collapseWhitespace(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC');
}

export function getSearchParamValue(text: string): string {
  return normalizeSearchText(text) ? collapseWhitespace(text) : '';
}

export function filterSongs(songs: ArtistSong[], query: string): ArtistSong[] {
  const needle = normalizeSearchText(query);
  if (!needle) return songs;

  return songs.filter(
    (song) =>
      normalizeSearchText(song.title).includes(needle) ||
      normalizeSearchText(song.subtitle ?? '').includes(needle),
  );
}

export function formatEnumLabel(value: string | null | undefined, fallback: string): string {
  const label = (value ?? '')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');

  return label || fallback;
}

export function getSongTabSummary(song: ArtistSong): SongTabSummary {
  const shown = (song.previewTabs ?? []).slice(0, MAX_PREVIEW_TABS).map((tab) => ({
    id: tab.id,
    type: formatEnumLabel(tab.tabType, 'Tab'),
    instrument: formatEnumLabel(tab.instrument, 'Other'),
  }));

  const links = shown.map((tab) => {
    const sameType = shown.filter((other) => other.type === tab.type);
    if (sameType.length === 1) return { id: tab.id, label: tab.type };

    const distinctInstruments = new Set(sameType.map((other) => other.instrument)).size;
    const suffix =
      distinctInstruments === sameType.length
        ? ` · ${tab.instrument}`
        : ` ${sameType.indexOf(tab) + 1}`;

    return { id: tab.id, label: `${tab.type}${suffix}` };
  });

  const remaining = links.length ? Math.max(0, song.publishedTabCount - links.length) : 0;

  return { links, remaining };
}

export function formatTabCount(count: number): string {
  return `${count} ${count === 1 ? 'tab' : 'tabs'}`;
}
