import { useCallback, useEffect, useRef, useState } from 'react';

export function useCopyToClipboard(resetDelayMs = 2000) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copyText = useCallback(
    async (value: string, key: string) => {
      let ok = false;
      try {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(value);
          ok = true;
        }
      } catch {
        ok = false;
      }

      if (!ok) {
        let textarea: HTMLTextAreaElement | null = null;
        try {
          textarea = document.createElement('textarea');
          textarea.value = value;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.top = '0';
          textarea.style.left = '0';
          textarea.style.opacity = '0.01';
          document.body.appendChild(textarea);
          textarea.focus();
          textarea.select();
          textarea.setSelectionRange(0, value.length);
          ok = document.execCommand('copy');
        } catch {
          ok = false;
        } finally {
          if (textarea && textarea.parentNode === document.body) {
            document.body.removeChild(textarea);
          }
        }
      }

      if (ok && mountedRef.current) {
        setCopiedKey(key);
        if (timerRef.current !== null) {
          window.clearTimeout(timerRef.current);
        }
        timerRef.current = window.setTimeout(() => {
          if (mountedRef.current) {
            setCopiedKey((current) => (current === key ? null : current));
          }
        }, resetDelayMs);
      }

      return ok;
    },
    [resetDelayMs],
  );

  return { copiedKey, copyText };
}
