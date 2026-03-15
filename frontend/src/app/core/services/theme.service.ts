import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

type ThemeMode = 'light' | 'dark';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly storageKey = 'ntt-theme';
  private readonly platformId = inject(PLATFORM_ID);
  private readonly themeSignal = signal<ThemeMode>('light');
  private initialized = false;

  readonly theme = this.themeSignal.asReadonly();

  constructor() {
    // Reactively apply theme whenever it changes
    effect(() => {
      const currentTheme = this.themeSignal();
      this.updateDomTheme(currentTheme);
    });
  }

  initialize(): void {
    if (this.initialized) {
      return;
    }

    const storedTheme = this.getStoredTheme();
    this.themeSignal.set(storedTheme ?? 'light');
    this.initialized = true;
  }

  toggleTheme(): void {
    const nextTheme: ThemeMode = this.themeSignal() === 'light' ? 'dark' : 'light';
    this.setTheme(nextTheme);
  }

  setTheme(theme: ThemeMode): void {
    this.themeSignal.set(theme);
    this.persistTheme(theme);
  }

  private getStoredTheme(): ThemeMode | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const stored = localStorage.getItem(this.storageKey);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return null;
  }

  private persistTheme(theme: ThemeMode): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    localStorage.setItem(this.storageKey, theme);
  }

  private updateDomTheme(theme: ThemeMode): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    document.documentElement.setAttribute('data-theme', theme);
  }
}
