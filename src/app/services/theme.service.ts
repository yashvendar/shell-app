import { Injectable, signal } from '@angular/core';

export type AppTheme = 'light' | 'dark';

const STORAGE_KEY = 'app-theme';

function getPreferredTheme(): AppTheme {
  const stored = (localStorage.getItem(STORAGE_KEY) as AppTheme | null) ?? null;
  if (stored === 'light' || stored === 'dark') return stored;

  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
  return prefersDark ? 'dark' : 'light';
}

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<AppTheme>('light');

  init() {
    const next = getPreferredTheme();
    this.setTheme(next);
  }

  toggle() {
    this.setTheme(this.theme() === 'dark' ? 'light' : 'dark');
  }

  setTheme(next: AppTheme) {
    this.theme.set(next);
    document.documentElement.dataset['theme'] = next;
    localStorage.setItem(STORAGE_KEY, next);
  }
}

