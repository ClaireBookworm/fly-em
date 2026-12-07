'use client';
import { useSyncExternalStore } from 'react';
export type Theme = 'light' | 'dark';
const changeEvent = 'fly-em-theme-change';
const storageKey = 'fly-em-theme';
export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.documentElement.classList.toggle('light', theme === 'light');
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    /* Preference still works without storage. */
  }
  window.dispatchEvent(new Event(changeEvent));
}
function subscribe(notify: () => void) {
  const sync = (e: StorageEvent) => {
    if (
      e.key === storageKey &&
      (e.newValue === 'light' || e.newValue === 'dark')
    )
      setTheme(e.newValue);
  };
  window.addEventListener(changeEvent, notify);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener(changeEvent, notify);
    window.removeEventListener('storage', sync);
  };
}
const snapshot = (): Theme =>
  document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
const serverSnapshot = (): Theme => 'light';
export const useTheme = () =>
  useSyncExternalStore(subscribe, snapshot, serverSnapshot);
const lightColors: Record<string, string> = {
  '#bee780': '#2f5d3a',
  '#80d1ce': '#166b68',
  '#edae7c': '#b05128',
  '#b8bcff': '#5b4c9a',
  '#e7bbde': '#984785',
  '#f6d783': '#966810',
  '#e9d99b': '#8b6e1f',
  '#d1a5de': '#7c438c',
  '#d9eccc': '#2f5d3a',
  '#c2e699': '#2f5d3a',
  '#304136': '#ded7c8',
  '#314535': '#ded7c8',
  '#586c5e': '#869083',
  '#6e8775': '#69786b',
  '#c1cda7': '#475c3e',
  '#e5f5bc': '#2b5936',
  '#879d8f': '#566859',
  '#8eae91': '#526f55',
  '#18271d': '#ebe6da',
  '#172729': '#e5eee8',
  '#e0f8ad': '#2f5d3a',
  '#f5f8e9': '#1c261f',
  '#ffffed': '#1c261f',
  '#8fa096': '#546458',
  '#b6c8bc': '#3c5242',
  '#819b86': '#536855',
  '#8da696': '#556b58',
  '#6e907c': '#536855',
  '#f2f6e7': '#2c3d35',
  '#f1f5d7': '#2c3d35',
  '#ffffff': '#1c261f',
  '#fff': '#1c261f',
};
export function themeColor(color: string, theme: Theme) {
  if (theme === 'dark') return color;
  const base = color.slice(0, 7).toLowerCase(),
    alpha = color.length === 9 ? color.slice(7) : '';
  return (lightColors[base] ?? base) + alpha;
}
