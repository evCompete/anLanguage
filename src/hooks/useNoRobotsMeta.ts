import { useEffect } from 'react';

/**
 * Injects `<meta name="robots" content="noindex, nofollow">` while mounted (e.g. sign-up only).
 * Removes it on unmount so other routes are not affected.
 */
export function useNoRobotsMeta(content = 'noindex, nofollow'): void {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = content;
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, [content]);
}
