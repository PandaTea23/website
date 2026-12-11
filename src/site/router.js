import { useEffect, useState } from 'react';

const listeners = new Set();
export function navigate(to, { replace = false } = {}) {
  if (to === window.location.pathname) return;
  window.history[replace ? 'replaceState' : 'pushState']({}, '', to);
  listeners.forEach(fn => fn(to));
}
window.addEventListener('popstate', () => listeners.forEach(fn => fn(window.location.pathname)));

export function usePath() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => { listeners.add(setPath); return () => listeners.delete(setPath); }, []);
  return path;
}

// Plain <a> for real links, with client-side navigation on ordinary clicks.
export function onLinkClick(e) {
  const a = e.currentTarget;
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (a.target === '_blank' || a.origin !== window.location.origin) return;
  e.preventDefault();
  navigate(a.pathname + a.search);
}
