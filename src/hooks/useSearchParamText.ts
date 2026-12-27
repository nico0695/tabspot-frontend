'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

interface UseSearchParamTextOptions {
  param: string;
  toParamValue: (text: string) => string;
  delayMs: number;
}

/**
 * Local text state mirrored to a search param with a delay. The URL never writes back into the
 * text, except on history navigation.
 */
export function useSearchParamText({ param, toParamValue, delayMs }: UseSearchParamTextOptions) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [text, setTextState] = useState(() => searchParams.get(param) ?? '');
  const pendingRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const cancel = useCallback(() => {
    clearTimeout(timerRef.current);
    pendingRef.current = null;
  }, []);

  const flush = useCallback(() => {
    const pending = pendingRef.current;
    cancel();
    // Never write onto another route's URL.
    if (pending === null || window.location.pathname !== pathname) return;

    const params = new URLSearchParams(window.location.search);
    const before = params.toString();
    const value = toParamValue(pending);
    if (value) params.set(param, value);
    else params.delete(param);

    const after = params.toString();
    if (after === before) return;

    const url = `${pathname}${after ? `?${after}` : ''}${window.location.hash}`;
    try {
      window.history.replaceState(null, '', url);
    } catch {
      // Browsers may reject frequent history updates; typing must keep working.
    }
  }, [cancel, param, pathname, toParamValue]);

  const setText = useCallback(
    (next: string) => {
      setTextState(next);
      cancel();
      pendingRef.current = next;
      timerRef.current = setTimeout(flush, delayMs);
    },
    [cancel, delayMs, flush],
  );

  const clear = useCallback(() => {
    setTextState('');
    pendingRef.current = '';
    flush();
  }, [flush]);

  useEffect(() => {
    const handlePopState = () => {
      cancel();
      if (window.location.pathname !== pathname) return;
      setTextState(new URLSearchParams(window.location.search).get(param) ?? '');
    };

    // Capture phase, so the URL is written before any link handler navigates away.
    window.addEventListener('click', flush, true);
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('click', flush, true);
      window.removeEventListener('popstate', handlePopState);
    };
  }, [cancel, flush, param, pathname]);

  useEffect(() => cancel, [cancel]);

  return { text, setText, clear, flush };
}
