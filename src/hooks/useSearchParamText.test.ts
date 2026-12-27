import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getSearchParamValue } from '@/features/catalog/catalog.utils';
import { useSearchParamText } from './useSearchParamText';

const PATH = '/artists/some-band';
const DELAY = 600;

vi.mock('next/navigation', () => ({
  usePathname: () => '/artists/some-band',
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

/** Sets the starting URL, renders the hook and only then watches history writes. */
function setup(url = PATH) {
  window.history.replaceState(null, '', url);
  const replaceState = vi.spyOn(window.history, 'replaceState');
  const hook = renderHook(() =>
    useSearchParamText({ param: 'q', toParamValue: getSearchParamValue, delayMs: DELAY }),
  );
  const type = (value: string) => act(() => hook.result.current.setText(value));
  return { ...hook, replaceState, type };
}

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const currentUrl = () => window.location.pathname + window.location.search + window.location.hash;
const popState = () => act(() => void window.dispatchEvent(new PopStateEvent('popstate')));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('useSearchParamText', () => {
  it('starts with the decoded value from the URL, or empty', () => {
    expect(setup(`${PATH}?q=a+%26+b+%23+%2B`).result.current.text).toBe('a & b # +');
    cleanup();
    vi.restoreAllMocks();
    expect(setup().result.current.text).toBe('');
  });

  it('updates the text at once and writes the URL after 600ms', () => {
    const { result, type, replaceState } = setup();

    type('blue');
    expect(result.current.text).toBe('blue');
    wait(DELAY - 1);
    expect(replaceState).not.toHaveBeenCalled();
    wait(1);

    expect(replaceState).toHaveBeenCalledExactlyOnceWith(null, '', `${PATH}?q=blue`);
  });

  it('writes once per pause, restarting the delay on every change', () => {
    const { type, replaceState } = setup();

    type('b');
    wait(400);
    type('bl');
    wait(DELAY - 1);
    expect(replaceState).not.toHaveBeenCalled();
    wait(DELAY * 3);

    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(currentUrl()).toBe(`${PATH}?q=bl`);
  });

  it('keeps a trailing space in the text while the URL gets the collapsed value', () => {
    const { result, rerender, type } = setup();

    type('  blue   moon ');
    wait(DELAY);
    rerender();

    expect(currentUrl()).toBe(`${PATH}?q=blue+moon`);
    expect(result.current.text).toBe('  blue   moon ');
  });

  it('keeps other params and the hash, and deletes only its param when blank', () => {
    const { type } = setup(`${PATH}?sort=year&q=old#songs`);

    type('new & more');
    wait(DELAY);
    expect(currentUrl()).toBe(`${PATH}?sort=year&q=new+%26+more#songs`);

    type('   ');
    wait(DELAY);
    expect(currentUrl()).toBe(`${PATH}?sort=year#songs`);
  });

  it('does not write when the param value is unchanged', () => {
    const { type, replaceState } = setup(`${PATH}?q=blue`);

    type('blue ');
    wait(DELAY);

    expect(replaceState).not.toHaveBeenCalled();
  });

  it('writes before a click reaches the clicked element', () => {
    const { type, replaceState } = setup();
    let urlSeenByLink = '';
    const link = document.body.appendChild(document.createElement('a'));
    link.addEventListener('click', (event) => {
      urlSeenByLink = currentUrl();
      event.stopPropagation();
    });

    type('blue');
    act(() => link.click());
    wait(DELAY);

    expect(urlSeenByLink).toBe(`${PATH}?q=blue`);
    expect(replaceState).toHaveBeenCalledTimes(1);
  });

  it('writes on flush and cancels the timer', () => {
    const { result, type, replaceState } = setup();

    type('blue');
    act(() => result.current.flush());
    expect(currentUrl()).toBe(`${PATH}?q=blue`);
    wait(DELAY);
    act(() => result.current.flush());

    expect(replaceState).toHaveBeenCalledTimes(1);
  });

  it('empties the text and writes at once on clear', () => {
    const { result, type, replaceState } = setup(`${PATH}?q=old&sort=year`);

    type('typed');
    act(() => result.current.clear());

    expect(result.current.text).toBe('');
    expect(currentUrl()).toBe(`${PATH}?sort=year`);
    wait(DELAY);
    expect(replaceState).toHaveBeenCalledTimes(1);
  });

  it('does not write onto the URL of another path', () => {
    const { result, type, replaceState } = setup();

    type('blue');
    window.history.replaceState(null, '', '/songs/other');
    replaceState.mockClear();
    wait(DELAY);
    act(() => result.current.clear());

    expect(replaceState).not.toHaveBeenCalled();
    expect(currentUrl()).toBe('/songs/other');
  });

  it('does not write after unmount', () => {
    const { type, unmount, replaceState } = setup();

    type('blue');
    unmount();
    wait(DELAY);
    window.dispatchEvent(new MouseEvent('click'));

    expect(replaceState).not.toHaveBeenCalled();
  });

  it('takes the URL value on popstate and drops the pending write', () => {
    const { result, type, replaceState } = setup();

    type('pending');
    window.history.replaceState(null, '', `${PATH}?q=earlier`);
    replaceState.mockClear();
    popState();
    wait(DELAY);

    expect(result.current.text).toBe('earlier');
    expect(replaceState).not.toHaveBeenCalled();
  });

  it('keeps the text on popstate to another path', () => {
    const { result, type } = setup();

    type('blue');
    window.history.replaceState(null, '', '/songs/other?q=foreign');
    popState();
    wait(DELAY);

    expect(result.current.text).toBe('blue');
    expect(currentUrl()).toBe('/songs/other?q=foreign');
  });

  it('keeps working when replaceState throws', () => {
    const { result, type, replaceState } = setup();
    replaceState.mockImplementationOnce(() => {
      throw new DOMException('Too many calls', 'SecurityError');
    });

    type('blue');
    expect(() => wait(DELAY)).not.toThrow();
    expect(replaceState).toHaveBeenCalledTimes(1);
    expect(result.current.text).toBe('blue');

    type('blues');
    wait(DELAY);
    expect(currentUrl()).toBe(`${PATH}?q=blues`);
  });
});
